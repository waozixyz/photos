import * as Box from "kryon/box";
import * as Button from "kryon/button";
import * as Image from "kryon/image";
import * as Scroll from "kryon/scroll";
import * as TextField from "kryon/text_field";
import * as Text from "kryon/text";
import * as Viewer from "viewer";
import * as Input from "kryon/tree_input";
import * as ScrollLayout from "kryon/scroll";
import * as Media from "mobile_media";
import * as JNI from "kryon/AndroidJni";
import * as Device from "kryon/AndroidDevice";
import * as Palette from "kryon/system_theme";
import * as Gesture from "mobile_viewer";
import * as Mobile from "mobile_state";
import * as Crypto from "backup_crypto";
import * as App from "kryon/app";
import * as PhotosIcon from "mingcute/mingcute_regular_pic";
import * as PhotosSelected from "mingcute/mingcute_filled_pic";
import * as AlbumsIcon from "mingcute/mingcute_regular_album_2";
import * as AlbumsSelected from "mingcute/mingcute_filled_album_2";
import * as VideosIcon from "mingcute/mingcute_regular_video";
import * as VideosSelected from "mingcute/mingcute_filled_video";
import * as SettingsIcon from "mingcute/mingcute_regular_settings_3";
import * as SettingsSelected from "mingcute/mingcute_filled_settings_3";
import * as BackIcon from "mingcute/mingcute_regular_arrow_left";
import * as ShareIcon from "mingcute/mingcute_regular_share_2";
import * as PlayIcon from "mingcute/mingcute_filled_play";
import * as ZoomIcon from "mingcute/mingcute_regular_zoom_in";
import * as FitIcon from "mingcute/mingcute_regular_fullscreen_exit";
import * as PreviousIcon from "mingcute/mingcute_regular_left";
import * as NextIcon from "mingcute/mingcute_regular_right";
import * as CloudIcon from "mingcute/mingcute_regular_cloud";
import * as LockIcon from "mingcute/mingcute_regular_lock";
import { Box as BoxView } from "kryon/tsx/box";
import { Button as ButtonView } from "kryon/tsx/button";
import { Image as ImageView } from "kryon/tsx/image";
import { Text as TextView } from "kryon/tsx/text";
import { Scroll as ScrollView } from "kryon/tsx/scroll";
import { Session } from "kryon/session";
import { Rectangle } from "kryon/geometry";
import { Color, StyleTokenColor } from "kryon/drawing_props";
import { ContentAlignment, ButtonTone, ButtonEmphasis, IconPlacement, ControlSize } from "kryon/control_props";
import { TextAlign } from "kryon/text_align";
import { ViewerImage } from "viewer_image";
import { TextFieldInputFor, TypedTextTake } from "kryon/key_input";
import { KeyboardTake, KeyboardModifiers } from "kryon/tree_input";
import { TextFromCString } from "std/byte_text_linux";
import { ControlledTextField } from "kryon/tsx/text_field";

function TopHeight(): float32 { return 56.0; }
function NavHeight(): float32 { return 64.0; }
function HeaderHeight(): float32 { return 44.0; }
function Gap(): float32 { return 2.0; }

function Password(session: Session, bounds: Rectangle, key: s32): void {
    let snapshot = Mobile.Zero1025u8();
    for (let i = s32(0n); i <= 1024n; i += s32(1n)) {
        snapshot[i] = Mobile.password[i];
    }
    let typed_bytes = Mobile.Zero256u8();
    let field: TextField.Props = nativeInit<TextField.Props>({});
    field.key = 84n;
    field.focus_id = 84n;
    field.bounds = bounds;
    field.label = "Recovery password";
    field.value = TextFromCString(nativeRef(snapshot[0n]));
    field.max_bytes = 1024n;
    field.secure = true;
    let mask = Mobile.Zero1025u8();
    let characters: s32 = s32(0n);
    for (const byte of field.value) {
        if ((byte & 192n) !== 128n) {
            mask[characters] = 42n;
            characters += 1n;
        }
    }
    field.display_value = TextFromCString(nativeRef(mask[0n]));
    field.cursor = Mobile.password_cursor;
    field.anchor = Mobile.password_anchor;
    field.focused = Mobile.password_focused;
    let typed = TypedTextTake(session, nativeSlice(typed_bytes));
    if (field.focused) {
        field.input = TextFieldInputFor(key, KeyboardModifiers(session), typed);
    }
    let result = <ControlledTextField session={session} props={field}/>;
    Mobile.password_cursor = result.cursor;
    Mobile.password_anchor = result.anchor;
    Mobile.password_focused = result.focused;
    if (result.edit.changed) {
        let length = s32(field.value.count);
        let change = result.edit;
        let next = length - (change.end - change.start) + s32(change.replacement.count);
        if (change.start >= 0n && change.end >= change.start && change.end <= length && next <= 1024n) {
            let tail = Mobile.Zero1025u8();
            let count = length - change.end;
            for (let i = s32(0n); i <= count - 1n; i += s32(1n)) {
                tail[i] = Mobile.password[change.end + i];
            }
            for (let i = s32(0n); i <= s32(change.replacement.count) - 1n; i += s32(1n)) {
                Mobile.password[change.start + i] = change.replacement[i];
            }
            for (let i = s32(0n); i <= count - 1n; i += s32(1n)) {
                Mobile.password[change.start + change.replacement.count + i] = tail[i];
            }
            for (let i = next; i <= 1024n; i += s32(1n)) {
                Mobile.password[i] = 0n;
            }
            for (let i = s32(0n); i <= 1024n; i += s32(1n)) {
                tail[i] = 0n;
            }
        }
    }
    Crypto.Clear(nativeSlice(snapshot));
    Crypto.Clear(nativeSlice(typed_bytes));
    Crypto.Clear(nativeSlice(mask));
}

function Label(session: Session, key: u64, value: string, bounds: Rectangle, font: s32 = 15n, align: TextAlign = TextAlign.TextAlignStart): void {
    let props: Text.Props = nativeInit<Text.Props>({});
    props.key = key;
    props.text = value;
    props.bounds = bounds;
    props.size = font;
    props.wrap = Text.Wrap.TextWrapNone;
    props.align = align;
    <TextView session={session} props={props}/>;
}

function Wrapped(session: Session, key: u64, value: string, bounds: Rectangle, font: s32 = 14n, align: TextAlign = TextAlign.TextAlignStart): void {
    let props: Text.Props = nativeInit<Text.Props>({});
    props.key = key;
    props.text = value;
    props.bounds = bounds;
    props.size = font;
    props.wrap = Text.Wrap.TextWrapAuto;
    props.align = align;
    <TextView session={session} props={props}/>;
}

// A settings row: full width, left aligned, like Ente's menu items.
function Row(session: Session, id: s32, value: string, bounds: Rectangle, enabled: boolean = true, primary: boolean = false): boolean {
    let props: Button.Props = nativeInit<Button.Props>({});
    props.key = u64(id);
    props.id = id;
    props.label = value;
    props.bounds = bounds;
    props.disabled = !enabled;
    props.content_alignment = ContentAlignment.ContentAlignmentStart;
    if (primary) {
        props.tone = ButtonTone.ButtonToneAccent;
    }
    return <ButtonView session={session} props={props}/>;
}

function Primary(session: Session, id: s32, value: string, bounds: Rectangle, enabled: boolean = true): boolean {
    let props: Button.Props = nativeInit<Button.Props>({});
    props.key = u64(id);
    props.id = id;
    props.label = value;
    props.bounds = bounds;
    props.disabled = !enabled;
    props.tone = ButtonTone.ButtonToneAccent;
    props.pill = true;
    return <ButtonView session={session} props={props}/>;
}

function IconButton(session: Session, id: s32, shape: string, label: string, bounds: Rectangle, enabled: boolean = true): boolean {
    let props: Button.Props = nativeInit<Button.Props>({});
    props.key = u64(id);
    props.id = id;
    props.label = label;
    props.icon_shape = shape;
    props.icon_only = true;
    props.emphasis = ButtonEmphasis.ButtonEmphasisGhost;
    props.circle = true;
    props.bounds = bounds;
    props.disabled = !enabled;
    return <ButtonView session={session} props={props}/>;
}

function Picture(session: Session, key: u64, path: NativeRef<u8>, alt: NativeRef<u8>, bounds: Rectangle): void {
    if (path[0n] === 0n) {
        return;
    }
    let props: Image.Props = nativeInit<Image.Props>({});
    props.key = key;
    props.asset_path = TextFromCString(path);
    props.alt_text = TextFromCString(alt);
    props.bounds = bounds;
    props.fit = Image.ImageFit.ImageFitCover;
    <ImageView session={session} props={props}/>;
}

function NavItem(session: Session, id: s32, label: string, shape: string, chosen: string, selected: boolean, bounds: Rectangle): boolean {
    let props: Button.Props = nativeInit<Button.Props>({});
    props.key = u64(id);
    props.id = id;
    props.label = label;
    props.icon_shape = (selected ? chosen : shape);
    props.icon_placement = IconPlacement.IconPlacementAbove;
    props.emphasis = ButtonEmphasis.ButtonEmphasisGhost;
    props.bounds = bounds;
    props.selected = selected;
    if (selected) {
        props.tone = ButtonTone.ButtonToneAccent;
    }
    return <ButtonView session={session} props={props}/>;
}

function Navigation(session: Session, viewport: Rectangle, tab: s32): void {
    let top = viewport.y + viewport.height - NavHeight();
    let bar: Box.Props = nativeInit<Box.Props>({});
    bar.key = 9n;
    bar.bounds = nativeInit<Rectangle>({x: viewport.x, y: top, width: viewport.width, height: NavHeight()});
    bar.fill = StyleTokenColor("canvas");
    <BoxView session={session} props={bar}/>;
    let line: Box.Props = nativeInit<Box.Props>({});
    line.key = 8n;
    line.bounds = nativeInit<Rectangle>({x: viewport.x, y: top, width: viewport.width, height: 1.0});
    line.fill = StyleTokenColor("border");
    <BoxView session={session} props={line}/>;
    let width = viewport.width / 4.0;
    if (NavItem(session, 10n, "Photos", PhotosIcon.Shape, PhotosSelected.Shape, tab === 0n, nativeInit<Rectangle>({x: viewport.x, y: top + 4.0, width: width, height: NavHeight() - 8.0}))) {
        Mobile.settings = false;
        Media.Request("view", "photos");
    }
    if (NavItem(session, 11n, "Albums", AlbumsIcon.Shape, AlbumsSelected.Shape, tab === 1n, nativeInit<Rectangle>({x: viewport.x + width, y: top + 4.0, width: width, height: NavHeight() - 8.0}))) {
        Mobile.settings = false;
        Media.Request("view", "albums");
    }
    if (NavItem(session, 12n, "Videos", VideosIcon.Shape, VideosSelected.Shape, tab === 2n, nativeInit<Rectangle>({x: viewport.x + 2.0 * width, y: top + 4.0, width: width, height: NavHeight() - 8.0}))) {
        Mobile.settings = false;
        Media.Request("view", "videos");
    }
    if (NavItem(session, 13n, "Settings", SettingsIcon.Shape, SettingsSelected.Shape, tab === 3n, nativeInit<Rectangle>({x: viewport.x + 3.0 * width, y: top + 4.0, width: width, height: NavHeight() - 8.0}))) {
        Mobile.settings = true;
        Mobile.scroll = 0n;
    }
}

function Compose(session: Session, viewport: Rectangle): s32 {
    if (Device.AndroidLifecyclePaused() !== 0n || Device.AndroidLifecycleFocused() === 0n) {
        Media.Clear();
        Media.last_poll = -1.0;
        Gesture.Reset(nativeRef(Mobile.gesture));
        Viewer.Reset();
        Mobile.ClearPassword();
        return 0n;
    }
    Media.Poll();
    Mobile.PrepareTypeface();
    if (Media.locked || Media.backup_pending || Media.backup_configured || !Media.recovery_selected) {
        Mobile.ClearPassword();
    }
    let viewing = Media.selected >= 0n && Media.count > 0n && !Mobile.settings;
    let dark: s32 = (Device.AndroidSystemDark() !== 0n || viewing ? 1n : 0n);
    if (dark !== Mobile.theme) {
        Palette.SystemPaletteInstall(Mobile.EntePalette(dark !== 0n));
        Mobile.theme = dark;
    }
    if (Media.selected !== Mobile.last_selected) {
        Viewer.Reset();
        Gesture.Reset(nativeRef(Mobile.gesture));
        Mobile.last_selected = Media.selected;
    }
    if (Mobile.settings || Media.loading || Media.selected < 0n) {
        Gesture.Reset(nativeRef(Mobile.gesture));
    }
    // Keep the grid where it was across loads, more items and the viewer;
    // only another view, folder or page starts again at the top.
    if (!Mobile.Same(nativeRef(Media.view[0n]), nativeRef(Mobile.last_view[0n])) || !Mobile.Same(nativeRef(Media.album[0n]), nativeRef(Mobile.last_album[0n])) || Media.page !== Mobile.last_page) {
        Mobile.scroll = 0n;
        Mobile.Copy(nativeSlice(Mobile.last_view), TextFromCString(nativeRef(Media.view[0n])));
        Mobile.Copy(nativeSlice(Mobile.last_album), TextFromCString(nativeRef(Media.album[0n])));
        Mobile.last_page = Media.page;
    }
    let background: Box.Props = nativeInit<Box.Props>({});
    background.key = 1n;
    background.bounds = viewport;
    background.fill = StyleTokenColor("canvas");
    <BoxView session={session} props={background}/>;
    let key = KeyboardTake(session);
    if (Mobile.password_focused && (key === 4n || key === Input.KeyEscape)) {
        Mobile.password_focused = false;
        key = 0n;
    }
    if (key === 4n || key === Input.KeyEscape) {
        if (Mobile.settings) {
            Mobile.settings = false;
            Mobile.ClearPassword();
        } else if (Media.selected >= 0n) {
            Media.Request("back");
        } else if (Media.album[0n] !== 0n) {
            Media.Request("back");
        } else {
            JNI.AndroidJniFinishActivity();
        }
    }
    let x = viewport.x + 16.0;
    let width = viewport.width - 32.0;
    if (Media.locked) {
        Gesture.Reset(nativeRef(Mobile.gesture));
        Viewer.Reset();
        let middle = viewport.y + viewport.height * 0.38;
        IconButton(session, 4n, LockIcon.Shape, "Locked", nativeInit<Rectangle>({x: viewport.x + viewport.width / 2.0 - 32.0, y: middle - 96.0, width: 64.0, height: 64.0}), false);
        Label(session, 5n, "Photos is locked", nativeInit<Rectangle>({x: x, y: middle - 16.0, width: width, height: 32.0}), 22n, TextAlign.TextAlignCenter);
        Wrapped(session, 8n, "Confirm your device screen lock to open Photos.", nativeInit<Rectangle>({x: x, y: middle + 24.0, width: width, height: 44.0}), 14n, TextAlign.TextAlignCenter);
        if (Primary(session, 6n, "Unlock", nativeInit<Rectangle>({x: x, y: middle + 84.0, width: width, height: 48.0}), !Media.auth_pending)) {
            Media.Request("unlock");
        }
        if (!Media.device_secure && Row(session, 7n, "Device security settings", nativeInit<Rectangle>({x: x, y: middle + 144.0, width: width, height: 48.0}))) {
            Media.Request("device_security");
        }
        Wrapped(session, 9n, TextFromCString(nativeRef(Media.security_status[0n])), nativeInit<Rectangle>({x: x, y: middle + 204.0, width: width, height: 44.0}), 13n, TextAlign.TextAlignCenter);
        return 0n;
    }
    if (viewing) {
        return ViewerFrame(session, viewport);
    }
    let tab: s32 = (Mobile.settings ? 3n : (TextFromCString(nativeRef(Media.view[0n])) === "albums" || Media.album[0n] !== 0n ? 1n : (TextFromCString(nativeRef(Media.view[0n])) === "videos" ? 2n : 0n)));
    Navigation(session, viewport, tab);
    let body = nativeInit<Rectangle>({x: viewport.x, y: viewport.y + TopHeight(), width: viewport.width, height: viewport.height - TopHeight() - NavHeight()});
    if (Mobile.settings || Media.permission_bits === 0n) {
        if (Media.permission_bits === 0n && !Mobile.settings) {
            return AccessFrame(session, viewport, body);
        }
        Label(session, 2n, "Settings", nativeInit<Rectangle>({x: x, y: viewport.y + 14.0, width: width, height: 30.0}), 22n);
        return SettingsFrame(session, body, key);
    }
    if (Media.album[0n] !== 0n) {
        if (IconButton(session, 63n, BackIcon.Shape, "Back to albums", nativeInit<Rectangle>({x: viewport.x + 4.0, y: viewport.y + 8.0, width: 40.0, height: 40.0}))) {
            Media.Request("back");
        }
        let folder = (Media.count > 0n ? TextFromCString(nativeRef(Media.photos[0n].folder[0n])) : "Album");
        Label(session, 2n, folder, nativeInit<Rectangle>({x: viewport.x + 52.0, y: viewport.y + 14.0, width: viewport.width - 180.0, height: 30.0}), 20n);
        if (Media.backup_ready) {
            let backup: Button.Props = nativeInit<Button.Props>({});
            backup.key = 90n;
            backup.id = 90n;
            backup.icon_shape = CloudIcon.Shape;
            backup.pill = true;
            backup.label = (Media.backup_folder_selected ? "Backing up" : "Back up");
            backup.disabled = Media.backup_scanning;
            backup.bounds = nativeInit<Rectangle>({x: viewport.x + viewport.width - 124.0, y: viewport.y + 10.0, width: 116.0, height: 36.0});
            if (Media.backup_folder_selected) {
                backup.tone = ButtonTone.ButtonToneAccent;
            } else {
                backup.emphasis = ButtonEmphasis.ButtonEmphasisOutline;
            }
            if (<ButtonView session={session} props={backup}/>) {
                Media.Request("backup_folder");
            }
        }
    } else {
        Label(session, 2n, (tab === 1n ? "Albums" : (tab === 2n ? "Videos" : "Photos")), nativeInit<Rectangle>({x: x, y: viewport.y + 14.0, width: width, height: 30.0}), 22n);
    }
    if (tab === 1n) {
        return AlbumsFrame(session, body);
    }
    return GridFrame(session, body);
}

// A slim scroll indicator over the content's edge, as Ente shows, instead of
// a desktop scrollbar track that covers the grid's last column.
function Slim(): ScrollLayout.ScrollMetrics {
    let metrics: ScrollLayout.ScrollMetrics = nativeInit<ScrollLayout.ScrollMetrics>({});
    metrics.scrollbar_width = 4n;
    metrics.safe_gap = 20n;
    metrics.default_wheel_step = 42n;
    metrics.drag_threshold = 5n;
    metrics.visual_bleed = 8n;
    metrics.thumb_min_height = 32n;
    return metrics;
}

function Status(session: Session, body: Rectangle, message: string): void {
    Wrapped(session, 64n, message, nativeInit<Rectangle>({x: body.x + 24.0, y: body.y + body.height * 0.35, width: body.width - 48.0, height: 48.0}), 15n, TextAlign.TextAlignCenter);
}

function GridFrame(session: Session, body: Rectangle): s32 {
    if (Media.count === 0n) {
        Status(session, body, (Media.loading ? "Loading your photos…" : "No photos or videos here yet"));
        return 0n;
    }
    // The tiles end where the scroll indicator begins.
    let width = body.width - float32(Slim().scrollbar_width);
    let columns: s32 = 4n;
    if (width >= 600.0) {
        columns = s32(width / 150.0);
    }
    let cell = (width - float32(columns - 1n) * Gap()) / float32(columns);
    if (Media.generation !== Mobile.labels_generation || Media.count !== Mobile.labels_count || !Mobile.Same(nativeRef(Mobile.labels_today[0n]), nativeRef(Media.today[0n])) || !Mobile.Same(nativeRef(Mobile.labels_locale[0n]), nativeRef(Media.locale[0n]))) {
        for (let i = s32(0n); i <= Media.count - 1n; i += s32(1n)) {
            Mobile.DayLabel(TextFromCString(nativeRef(Media.photos[i].date[0n])), nativeSlice(Mobile.day_label[i]));
        }
        Mobile.labels_generation = Media.generation;
        Mobile.labels_count = Media.count;
        Mobile.Copy(nativeSlice(Mobile.labels_today), TextFromCString(nativeRef(Media.today[0n])));
        Mobile.Copy(nativeSlice(Mobile.labels_locale), TextFromCString(nativeRef(Media.locale[0n])));
    }
    let y: float32 = 0.0;
    let column: s32 = s32(0n);
    for (let i = s32(0n); i <= Media.count - 1n; i += s32(1n)) {
        Mobile.header[i] = i === 0n || !Mobile.Same(nativeRef(Media.photos[i].date[0n]), nativeRef(Media.photos[i - 1n].date[0n]));
        if (Mobile.header[i]) {
            if (column !== 0n) {
                y += cell + Gap();
                column = 0n;
            }
            Mobile.header_y[i] = y;
            y += HeaderHeight();
        }
        Mobile.tile_x[i] = float32(column) * (cell + Gap());
        Mobile.tile_y[i] = y;
        column += 1n;
        if (column === columns) {
            column = 0n;
            y += cell + Gap();
        }
    }
    if (column !== 0n) {
        y += cell + Gap();
    }
    let total = y + 16.0;
    let props: Scroll.Props = nativeInit<Scroll.Props>({});
    props.key = 50n;
    props.metrics = Slim();
    props.bounds = body;
    props.content_height = s32(total);
    props.scroll_offset = Mobile.scroll;
    <ScrollView session={session} props={props} children={(scrolling: Scroll.ScrollResult): void => {
        Mobile.scroll = scrolling.scroll_offset;
        let offset = body.y - float32(Mobile.scroll);
        for (let i = s32(0n); i <= Media.count - 1n; i += s32(1n)) {
            if (Mobile.header[i] && Mobile.header_y[i] + offset + HeaderHeight() >= body.y && Mobile.header_y[i] + offset <= body.y + body.height) {
                Label(session, u64(5000n + i), TextFromCString(nativeRef(Mobile.day_label[i][0n])), nativeInit<Rectangle>({x: body.x + 16.0, y: Mobile.header_y[i] + offset + 12.0, width: body.width - 32.0, height: 24.0}), 16n);
            }
            let top = Mobile.tile_y[i] + offset;
            if (top + cell < body.y || top > body.y + body.height) {
                continue;
            }
            let bounds = nativeInit<Rectangle>({x: body.x + Mobile.tile_x[i], y: top, width: cell, height: cell});
            let photo = nativeRef(Media.photos[i]);
            Picture(session, u64(2000n + i), nativeRef(photo.image[0n]), nativeRef(photo.name[0n]), bounds);
            let open: Button.Props = nativeInit<Button.Props>({});
            open.key = u64(3000n + i);
            open.id = 3000n + i;
            open.label = TextFromCString(nativeRef(photo.name[0n]));
            open.bounds = bounds;
            open.invisible = true;
            if (<ButtonView session={session} props={open}/>) {
                Media.Request("open", TextFromCString(nativeRef(photo.id[0n])));
            }
            if (photo.video) {
                let badge: Button.Props = nativeInit<Button.Props>({});
                badge.key = u64(4000n + i);
                badge.id = 4000n + i;
                badge.label = "Play video";
                badge.icon_shape = PlayIcon.Shape;
                badge.icon_only = true;
                badge.circle = true;
                badge.size = ControlSize.ControlSizeSmall;
                badge.bounds = nativeInit<Rectangle>({x: bounds.x + 6.0, y: bounds.y + cell - 34.0, width: 28.0, height: 28.0});
                if (<ButtonView session={session} props={badge}/>) {
                    Media.Request("open", TextFromCString(nativeRef(photo.id[0n])));
                }
            }
        }
    }}/>;
    // Continuous scrolling: fetch the next items before the end is reached.
    if (Media.more && !Media.loading && Mobile.more_generation !== Media.generation && float32(Mobile.scroll) + body.height * 2.5 >= total) {
        Mobile.more_generation = Media.generation;
        Media.Request("more");
    }
    return 0n;
}

function AlbumsFrame(session: Session, body: Rectangle): s32 {
    if (Media.album_count === 0n) {
        Status(session, body, (Media.loading ? "Loading albums…" : "No device albums yet"));
        return 0n;
    }
    let columns: s32 = 2n;
    if (body.width >= 560.0) {
        columns = s32(body.width / 200.0);
    }
    let spacing: float32 = 12.0;
    let size: float32 = (body.width - 32.0 - float32(columns - 1n) * spacing) / float32(columns);
    let height: float32 = size + 52.0;
    let rows = (Media.album_count + columns - 1n) / columns;
    let props: Scroll.Props = nativeInit<Scroll.Props>({});
    props.key = 51n;
    props.metrics = Slim();
    props.bounds = body;
    props.content_height = s32(float32(rows) * height + 16.0);
    props.scroll_offset = Mobile.scroll;
    <ScrollView session={session} props={props} children={(scrolling: Scroll.ScrollResult): void => {
        Mobile.scroll = scrolling.scroll_offset;
        for (let i = s32(0n); i <= Media.album_count - 1n; i += s32(1n)) {
            let bx = body.x + 16.0 + float32(i % columns) * (size + spacing);
            let by = body.y + 8.0 + float32(i / columns) * height - float32(Mobile.scroll);
            if (by + height < body.y || by > body.y + body.height) {
                continue;
            }
            let group = nativeRef(Media.albums[i]);
            let frame: Box.Props = nativeInit<Box.Props>({});
            frame.key = u64(6000n + i);
            frame.bounds = nativeInit<Rectangle>({x: bx, y: by, width: size, height: size});
            frame.fill = StyleTokenColor("surface");
            frame.radius = 10.0;
            <BoxView session={session} props={frame}/>;
            Picture(session, u64(6100n + i), nativeRef(group.cover[0n]), nativeRef(group.name[0n]), nativeInit<Rectangle>({x: bx, y: by, width: size, height: size}));
            let open: Button.Props = nativeInit<Button.Props>({});
            open.key = u64(1000n + i);
            open.id = 1000n + i;
            open.label = TextFromCString(nativeRef(group.name[0n]));
            open.bounds = nativeInit<Rectangle>({x: bx, y: by, width: size, height: height});
            open.invisible = true;
            if (<ButtonView session={session} props={open}/>) {
                Media.Request("album", TextFromCString(nativeRef(group.id[0n])));
            }
            Label(session, u64(6200n + i), TextFromCString(nativeRef(group.name[0n])), nativeInit<Rectangle>({x: bx, y: by + size + 8.0, width: size, height: 22.0}), 15n);
            let count: [u8, u8, u8, u8, u8, u8, u8, u8, u8, u8, u8, u8, u8, u8, u8, u8, u8, u8, u8, u8, u8, u8, u8, u8] = [u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n), u8(0n)];
            let at: s32 = s32(0n);
            Mobile.PutNumber(nativeSlice(count), nativeRef(at), s64(group.count));
            Mobile.Put(nativeSlice(count), nativeRef(at), (group.count === 1n ? " item" : " items"));
            Label(session, u64(6300n + i), TextFromCString(nativeRef(count[0n])), nativeInit<Rectangle>({x: bx, y: by + size + 30.0, width: size, height: 18.0}), 12n);
        }
    }}/>;
    return 0n;
}

function AccessFrame(session: Session, viewport: Rectangle, body: Rectangle): s32 {
    let x = body.x + 24.0;
    let width = body.width - 48.0;
    let middle = body.y + body.height * 0.32;
    IconButton(session, 20n, PhotosIcon.Shape, "Photos", nativeInit<Rectangle>({x: body.x + body.width / 2.0 - 32.0, y: middle - 84.0, width: 64.0, height: 64.0}), false);
    Label(session, 21n, "Your photos, on this device", nativeInit<Rectangle>({x: x, y: middle, width: width, height: 30.0}), 20n, TextAlign.TextAlignCenter);
    Wrapped(session, 22n, "Allow Photos to read the photos and videos you choose. Originals stay on this phone.", nativeInit<Rectangle>({x: x, y: middle + 38.0, width: width, height: 48.0}), 14n, TextAlign.TextAlignCenter);
    if (Primary(session, 23n, "Allow access", nativeInit<Rectangle>({x: x, y: middle + 104.0, width: width, height: 48.0}))) {
        Media.Request("access");
    }
    if (Row(session, 24n, "Open system settings", nativeInit<Rectangle>({x: x, y: middle + 164.0, width: width, height: 48.0}))) {
        Media.Request("settings");
    }
    viewport;
    return 0n;
}

function Section(session: Session, key: u64, title: string, x: float32, y: float32, width: float32): void {
    Label(session, key, title, nativeInit<Rectangle>({x: x, y: y, width: width, height: 22.0}), 13n);
}

function SettingsFrame(session: Session, body: Rectangle, key: s32): s32 {
    let x = body.x + 16.0;
    let width = body.width - 32.0;
    let panel: Scroll.Props = nativeInit<Scroll.Props>({});
    panel.key = 70n;
    panel.metrics = Slim();
    panel.bounds = body;
    panel.content_height = 1260n;
    panel.scroll_offset = Mobile.scroll;
    <ScrollView session={session} props={panel} children={(scrolled: Scroll.ScrollResult): void => {
        Mobile.scroll = scrolled.scroll_offset;
        let y = body.y + 8.0 - float32(Mobile.scroll);
        Section(session, 21n, "PHOTO ACCESS", x, y, width);
        y += 28.0;
        if (Row(session, 23n, "Choose photos and videos", nativeInit<Rectangle>({x: x, y: y, width: width, height: 52.0}))) {
            Media.Request("access");
        }
        y += 58.0;
        if (Row(session, 24n, "System settings", nativeInit<Rectangle>({x: x, y: y, width: width, height: 52.0}))) {
            Media.Request("settings");
        }
        y += 58.0;
        if (Row(session, 25n, "Refresh gallery", nativeInit<Rectangle>({x: x, y: y, width: width, height: 52.0}), Media.permission_bits !== 0n)) {
            Mobile.settings = false;
            Media.Request("refresh");
        }
        y += 58.0;
        Wrapped(session, 26n, "Your original files stay on this device.", nativeInit<Rectangle>({x: x, y: y, width: width, height: 22.0}), 13n);
        y += 40.0;
        Section(session, 71n, "PRIVACY", x, y, width);
        y += 28.0;
        if (Row(session, 72n, (Media.lock_enabled ? "Turn off device lock" : "Enable device lock"), nativeInit<Rectangle>({x: x, y: y, width: width, height: 52.0}), !Media.auth_pending)) {
            Media.Request((Media.lock_enabled ? "disable_lock" : "enable_lock"));
        }
        y += 58.0;
        if (Media.lock_enabled) {
            if (Row(session, 73n, "Lock now", nativeInit<Rectangle>({x: x, y: y, width: width, height: 52.0}), !Media.auth_pending)) {
                Mobile.settings = false;
                Media.Request("lock");
            }
            y += 58.0;
        }
        if (Row(session, 74n, (Media.hide_content ? "Allow screenshots and recent-app previews" : "Hide content in screenshots and recent apps"), nativeInit<Rectangle>({x: x, y: y, width: width, height: 52.0}))) {
            Media.Request("hide_content");
        }
        y += 58.0;
        Wrapped(session, 75n, "Device lock asks again when Photos returns from the background.", nativeInit<Rectangle>({x: x, y: y, width: width, height: 40.0}), 13n);
        y += 44.0;
        if (Media.security_status[0n] !== 0n) {
            Wrapped(session, 76n, TextFromCString(nativeRef(Media.security_status[0n])), nativeInit<Rectangle>({x: x, y: y, width: width, height: 40.0}), 13n);
            y += 44.0;
        }
        y += 8.0;
        Section(session, 80n, "THINKPAD BACKUP", x, y, width);
        y += 28.0;
        Wrapped(session, 81n, TextFromCString(nativeRef(Media.backup_status[0n])), nativeInit<Rectangle>({x: x, y: y, width: width, height: 40.0}), 14n);
        y += 46.0;
        if (!Media.backup_configured) {
            if (Row(session, 82n, "Choose encrypted recovery file", nativeInit<Rectangle>({x: x, y: y, width: width, height: 52.0}), !Media.backup_pending)) {
                Mobile.ClearPassword();
                Media.Request("choose_recovery");
            }
            y += 58.0;
            if (Media.recovery_selected && !Media.backup_pending) {
                Password(session, nativeInit<Rectangle>({x: x, y: y, width: width, height: 48.0}), key);
                y += 56.0;
                if (Row(session, 85n, "Restore backup keys", nativeInit<Rectangle>({x: x, y: y, width: width, height: 52.0}), Mobile.password[0n] !== 0n, true)) {
                    Media.Restore(TextFromCString(nativeRef(Mobile.password[0n])));
                    Mobile.ClearPassword();
                }
                y += 58.0;
            }
            Wrapped(session, 86n, "Use the recovery file saved in desktop Photos.", nativeInit<Rectangle>({x: x, y: y, width: width, height: 22.0}), 13n);
            y += 34.0;
        }
        if (Media.backup_queue_status[0n] !== 0n) {
            Wrapped(session, 87n, TextFromCString(nativeRef(Media.backup_queue_status[0n])), nativeInit<Rectangle>({x: x, y: y, width: width, height: 44.0}), 13n);
            y += 50.0;
        }
        if (Media.backup_ready) {
            if (Row(session, 88n, "Scan selected folders", nativeInit<Rectangle>({x: x, y: y, width: width, height: 52.0}), !Media.backup_scanning)) {
                Media.Request("scan_backup");
            }
            y += 58.0;
            if (Row(session, 89n, "Stop camera queue", nativeInit<Rectangle>({x: x, y: y, width: width, height: 52.0}), Media.backup_folder_count > 0n)) {
                Media.Request("stop_backup_queue");
            }
            y += 58.0;
            if (Row(session, 91n, "Prepare selected photos", nativeInit<Rectangle>({x: x, y: y, width: width, height: 52.0}), !Media.backup_preparing && Media.backup_queued > Media.backup_prepared)) {
                Media.Request("prepare_backup");
            }
            y += 58.0;
            if (Row(session, 92n, (Media.backup_uploading ? "Uploading to ThinkPad" : "Upload to ThinkPad"), nativeInit<Rectangle>({x: x, y: y, width: width, height: 52.0}), !Media.backup_uploading && Media.backup_prepared > 0n, true)) {
                Media.Request("upload_backup");
            }
            y += 58.0;
        }
    }}/>;
    return 0n;
}

function ViewerFrame(session: Session, viewport: Rectangle): s32 {
    let photo = nativeRef(Media.photos[0n]);
    let black: Box.Props = nativeInit<Box.Props>({});
    black.key = 39n;
    black.bounds = viewport;
    black.fill = nativeInit<Color>({r: 0n, g: 0n, b: 0n, a: 255n});
    <BoxView session={session} props={black}/>;
    let image_bounds = nativeInit<Rectangle>({x: viewport.x, y: viewport.y + TopHeight(), width: viewport.width, height: viewport.height - TopHeight() - 112.0});
    let touch = Input.PointerSample(session);
    let move = Gesture.Update(nativeRef(Mobile.gesture), !Media.loading, Input.PointInBounds(touch.x, touch.y, image_bounds), touch.x, touch.y, touch.pressed, touch.down, touch.released, Mobile.Now(), image_bounds.width, Viewer.zoom);
    if (move.navigation !== 0n) {
        Media.Request((move.navigation > 0n ? "next" : "previous"));
    }
    if (move.double_tap) {
        if (Viewer.zoom > 1.01) {
            Viewer.Fit();
        } else {
            Viewer.ChangeZoom(2.0);
        }
    }
    ViewerImage(session, 40n, TextFromCString(nativeRef(photo.image[0n])), TextFromCString(nativeRef(photo.name[0n])), image_bounds);
    if (IconButton(session, 30n, BackIcon.Shape, "Back", nativeInit<Rectangle>({x: viewport.x + 4.0, y: viewport.y + 8.0, width: 40.0, height: 40.0}))) {
        Media.Request("back");
    }
    Label(session, 41n, TextFromCString(nativeRef(photo.name[0n])), nativeInit<Rectangle>({x: viewport.x + 52.0, y: viewport.y + 8.0, width: viewport.width - 112.0, height: 22.0}), 15n);
    let day = Mobile.Zero128u8();
    Mobile.DayLabel(TextFromCString(nativeRef(photo.date[0n])), nativeSlice(day));
    Label(session, 42n, TextFromCString(nativeRef(day[0n])), nativeInit<Rectangle>({x: viewport.x + 52.0, y: viewport.y + 30.0, width: viewport.width - 112.0, height: 18.0}), 12n);
    if (photo.video) {
        if (IconButton(session, 31n, PlayIcon.Shape, "Play video", nativeInit<Rectangle>({x: viewport.x + viewport.width - 48.0, y: viewport.y + 8.0, width: 40.0, height: 40.0}))) {
            Media.Request("play");
        }
    } else if (IconButton(session, 31n, ShareIcon.Shape, "Share", nativeInit<Rectangle>({x: viewport.x + viewport.width - 48.0, y: viewport.y + 8.0, width: 40.0, height: 40.0}))) {
        Media.Request("share");
    }
    let bottom = viewport.y + viewport.height - 112.0;
    Label(session, 43n, TextFromCString(nativeRef(photo.folder[0n])), nativeInit<Rectangle>({x: viewport.x + 16.0, y: bottom + 8.0, width: viewport.width - 32.0, height: 20.0}), 13n, TextAlign.TextAlignCenter);
    let step = viewport.width / 4.0;
    let row = bottom + 44.0;
    if (IconButton(session, 32n, PreviousIcon.Shape, "Previous", nativeInit<Rectangle>({x: viewport.x + step * 0.5 - 24.0, y: row, width: 48.0, height: 48.0}), !Media.loading)) {
        Media.Request("previous");
    }
    if (IconButton(session, 33n, FitIcon.Shape, "Fit", nativeInit<Rectangle>({x: viewport.x + step * 1.5 - 24.0, y: row, width: 48.0, height: 48.0}))) {
        Viewer.Fit();
    }
    if (IconButton(session, 34n, ZoomIcon.Shape, "Zoom in", nativeInit<Rectangle>({x: viewport.x + step * 2.5 - 24.0, y: row, width: 48.0, height: 48.0}))) {
        Viewer.ChangeZoom(1.5);
    }
    if (IconButton(session, 35n, NextIcon.Shape, "Next", nativeInit<Rectangle>({x: viewport.x + step * 3.5 - 24.0, y: row, width: 48.0, height: 48.0}), !Media.loading)) {
        Media.Request("next");
    }
    return 0n;
}
export function Frame(frame: App.Frame): void {
    const session: Session = {slot: frame.slot, epoch: frame.epoch};
    Compose(session, frame.viewport);
}

export function main(): s32 {
    return App.Run({title: "Photos"}, Frame);
}
