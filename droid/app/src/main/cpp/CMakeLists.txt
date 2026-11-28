cmake_minimum_required(VERSION 3.22)
project(Photos C)

get_filename_component(REPO_ROOT "${CMAKE_CURRENT_LIST_DIR}/../../../../.." ABSOLUTE)
if(NOT DEFINED KRYON_DIR OR NOT DEFINED ZIRAN_DIR)
    message(FATAL_ERROR
        "kryon build --profile android passes -DKRYON_DIR and -DZIRAN_DIR; "
        "a manual Gradle run passes them as -P properties")
endif()
get_filename_component(KRYON_DIR "${KRYON_DIR}" ABSOLUTE BASE_DIR "${REPO_ROOT}")
get_filename_component(ZIRAN_DIR "${ZIRAN_DIR}" ABSOLUTE BASE_DIR "${REPO_ROOT}")
include("${KRYON_DIR}/cmake/KryonAndroid.cmake")
find_package(Python3 3.11 REQUIRED COMPONENTS Interpreter)

set(ZIRAN_BIN "${ZIRAN_DIR}/build/bin/ziran")
set(ZI2C_BIN "${ZIRAN_DIR}/build/bin/zi2c")
if(NOT EXISTS "${ZIRAN_BIN}" OR NOT EXISTS "${ZI2C_BIN}")
    message(FATAL_ERROR
        "The pinned Ziran toolchain in ${ZIRAN_DIR} is not built; "
        "run kryon build --profile android, which builds it first")
endif()

set(APP_ZIRAN_DEFINES --define ANDROID_BUILD)
if(CMAKE_BUILD_TYPE STREQUAL "Debug")
    list(APPEND APP_ZIRAN_DEFINES --define PHOTOS_VERIFY)
endif()
if(ANDROID_ABI STREQUAL "arm64-v8a")
    set(APP_ZIRAN_ARCH __aarch64__)
elseif(ANDROID_ABI STREQUAL "armeabi-v7a")
    set(APP_ZIRAN_ARCH __arm__)
elseif(ANDROID_ABI STREQUAL "x86_64")
    set(APP_ZIRAN_ARCH __x86_64__)
elseif(ANDROID_ABI STREQUAL "x86")
    set(APP_ZIRAN_ARCH __i386__)
else()
    message(FATAL_ERROR "Unsupported Android ABI: ${ANDROID_ABI}")
endif()
list(APPEND APP_ZIRAN_DEFINES --define ${APP_ZIRAN_ARCH})

set(APP_ZIRAN_IR_DIR "${CMAKE_BINARY_DIR}/ziran/ir")
set(APP_ZIRAN_GEN_DIR "${CMAKE_BINARY_DIR}/ziran/generated")
set(APP_ZIRAN_MANIFEST "${CMAKE_BINARY_DIR}/ziran/generated-sources.cmake")
execute_process(COMMAND "${ZIRAN_BIN}" pkg path mesh_client --locked
    WORKING_DIRECTORY "${REPO_ROOT}" OUTPUT_VARIABLE MESH_CLIENT_DIR
    OUTPUT_STRIP_TRAILING_WHITESPACE COMMAND_ERROR_IS_FATAL ANY)
file(GLOB_RECURSE APP_ZIRAN_SOURCES CONFIGURE_DEPENDS
    "${REPO_ROOT}/src/*.zi" "${REPO_ROOT}/src/*.ts" "${REPO_ROOT}/src/*.tsx")
file(GLOB_RECURSE APP_LIBRARY_ZIRAN_SOURCES CONFIGURE_DEPENDS
    "${KRYON_DIR}/src/ui/*.zi" "${KRYON_DIR}/src/backend/*.zi"
    "${ZIRAN_DIR}/std/*.zi" "${MESH_CLIENT_DIR}/*.zi")
if(NOT DEFINED APP_MODULE_PATH_ARGS_JSON)
    set(APP_MODULE_PATH_ARGS_JSON "\"\"")
endif()
# Kryon has one project-wide entry. The Android generator binds the mobile
# program to the NativeActivity host, while desktop and ZX share app.tsx.
execute_process(COMMAND "${Python3_EXECUTABLE}"
    "${KRYON_DIR}/scripts/generate_android_sources.py"
    --ziran "${ZIRAN_BIN}" --zi2c "${ZI2C_BIN}"
    --root "${REPO_ROOT}" --kryon "${KRYON_DIR}"
    --entry src/mobile_app.tsx
    --ir "${APP_ZIRAN_IR_DIR}" --output "${APP_ZIRAN_GEN_DIR}"
    --manifest "${APP_ZIRAN_MANIFEST}" ${APP_ZIRAN_DEFINES}
    "--module-path-args-json=${APP_MODULE_PATH_ARGS_JSON}"
    WORKING_DIRECTORY "${REPO_ROOT}" COMMAND_ERROR_IS_FATAL ANY)
include("${APP_ZIRAN_MANIFEST}")
# A rebuilt compiler regenerates the C as well.
set_property(DIRECTORY APPEND PROPERTY CMAKE_CONFIGURE_DEPENDS
    ${APP_ZIRAN_SOURCES} ${APP_LIBRARY_ZIRAN_SOURCES}
    ${APP_ZIRAN_CONFIGURE_INPUTS}
    "${REPO_ROOT}/ziran.toml" "${REPO_ROOT}/ziran.lock"
    "${KRYON_DIR}/scripts/generate_android_sources.py"
    "${ZIRAN_BIN}" "${ZI2C_BIN}")

add_library(main SHARED ${APP_ZIRAN_GENERATED_SOURCES})
kryon_android_app(main)
kryon_android_host(main ${APP_ZIRAN_GENERATED_SOURCES})
app_ziran_link_native(main)

target_include_directories(main PRIVATE "${ZIRAN_DIR}/include")
# Generated module names such as math.h must not shadow libc's <math.h> in
# native dependencies. Generated Ziran modules use quoted includes.
foreach(directory ${APP_ZIRAN_INCLUDE_DIRS})
    target_compile_options(main PRIVATE "-iquote${directory}")
endforeach()

target_link_libraries(main PRIVATE z)
if(APP_ZIRAN_BUNDLE_RUNTIME)
    set(APP_BUNDLE_RUNTIME_DIR "${CMAKE_BINARY_DIR}/bundle-runtime")
    execute_process(COMMAND "${Python3_EXECUTABLE}"
        "${KRYON_DIR}/scripts/build_android_runtime.py"
        --source "${ZIRAN_DIR}" --output "${APP_BUNDLE_RUNTIME_DIR}"
        --cc "${CMAKE_C_COMPILER} --target=${CMAKE_C_COMPILER_TARGET} --sysroot=${CMAKE_SYSROOT}"
        --ar "${CMAKE_AR}" --objcopy "${CMAKE_OBJCOPY}"
        "--flags=-O2 -fPIC"
        COMMAND_ERROR_IS_FATAL ANY)
    target_link_libraries(main PRIVATE "${APP_BUNDLE_RUNTIME_DIR}/libziran.a")
endif()
set(PHOTOS_SODIUM "${REPO_ROOT}/build/android/crypto/${ANDROID_ABI}/install/lib/libsodium.a")
if(NOT EXISTS "${PHOTOS_SODIUM}")
    message(FATAL_ERROR "Run make android-crypto for the Photos Android encryption libraries")
endif()
target_link_libraries(main PRIVATE "${PHOTOS_SODIUM}")
if(NOT DEFINED PHOTOS_LIBOQS_SRC)
    message(FATAL_ERROR "Run make android to resolve the pinned account-signing package")
endif()
set(OQS_BUILD_ONLY_LIB ON CACHE BOOL "" FORCE)
set(OQS_USE_OPENSSL OFF CACHE BOOL "" FORCE)
set(OQS_DIST_BUILD OFF CACHE BOOL "" FORCE)
set(OQS_OPT_TARGET generic CACHE STRING "" FORCE)
set(OQS_MINIMAL_BUILD SIG_ml_dsa_44 CACHE STRING "" FORCE)
set(BUILD_SHARED_LIBS OFF CACHE BOOL "" FORCE)
set(CMAKE_POSITION_INDEPENDENT_CODE ON)
add_subdirectory("${PHOTOS_LIBOQS_SRC}" "${CMAKE_BINARY_DIR}/liboqs" EXCLUDE_FROM_ALL)
target_link_libraries(main PRIVATE oqs)
