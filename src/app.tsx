import * as Collage from "collage";
import * as Box from "kryon/box";
import * as Button from "kryon/button";
import * as ContextMenu from "kryon/context_menu";
import * as Image from "kryon/image";
import * as Scroll from "kryon/scroll";
import * as Slider from "kryon/slider";
import * as SvgIcon from "kryon/svg_icon";
import * as TextField from "kryon/text_field";
import * as Text from "kryon/text";
import * as EnteTheme from "ente_theme";
import * as Icons from "ente_icons";
import * as Model from "model";
import * as Headings from "day_heading";
import * as Playback from "playback";
import * as Crop from "crop";
import * as Viewer from "viewer";
import * as Map from "map";
import * as TextDetection from "text_detection";
import * as QRDetection from "qr_detection";
import * as Input from "kryon/tree_input";
import * as HostWindow from "kryon/Window";
import * as Desktop from "photos_ui";
import * as App from "kryon/app";
import { Box as BoxView } from "kryon/tsx/box";
import { Button as ButtonView } from "kryon/tsx/button";
import { ContextMenu as ContextMenuView } from "kryon/tsx/context_menu";
import { Image as ImageView } from "kryon/tsx/image";
import { Slider as SliderView } from "kryon/tsx/slider";
import { SvgIcon as SvgIconView } from "kryon/tsx/svg_icon";
import { Text as TextWidget } from "kryon/tsx/text";
import { Scroll as ScrollView } from "kryon/tsx/scroll";
import { Session } from "kryon/session";
import { Rectangle } from "kryon/geometry";
import { Color } from "kryon/drawing_props";
import { ContentAlignment } from "kryon/control_props";
import { TextFieldInputFor, TypedTextTake } from "kryon/key_input";
import { DateNumber } from "std/date_parse";
import { TextUntilNul } from "std/text_buffer";
import { StartsWithFoldASCII } from "std/text";
import { ViewerImage } from "viewer_image";
import { Vec } from "std/vec";
import { ControlledTextField } from "kryon/tsx/text_field";

function AlbumContextMenu(session: Session, escape: boolean): void {
    if (!Desktop.album_menu_open) {
        return;
    }
    let target = TextUntilNul(nativeSlice(Desktop.album_menu_name));
    if (target === "") {
        Desktop.album_menu_open = false;
        return;
    }
    let items = Desktop.Zero18ContextMenuContextMenuItem();
    let n: s32 = 0n;
    let already_open = (Model.view === "photos" || Model.view === "hidden") && TextUntilNul(nativeSlice(Model.album)) === target;
    if (!already_open) {
        Desktop.AddItem(nativeSlice(items), nativeRef(n), 1n, (Desktop.album_menu_place ? "Open place" : "Open album"));
    }
    if (!Desktop.album_menu_hidden) {
        Desktop.AddItem(nativeSlice(items), nativeRef(n), 2n, "Slideshow", Desktop.album_menu_count === 0n || Model.loading);
    }
    Desktop.AddSep(nativeSlice(items), nativeRef(n));
    Desktop.AddItem(nativeSlice(items), nativeRef(n), 3n, (Desktop.album_menu_place ? "Rename place" : "Rename album"), Model.loading);
    Desktop.AddItem(nativeSlice(items), nativeRef(n), 4n, "Edit description", Model.loading);
    if (!Desktop.album_menu_smart) {
        Desktop.AddItem(nativeSlice(items), nativeRef(n), 5n, "Change cover", Desktop.album_menu_count === 0n || Model.loading);
        Desktop.AddItem(nativeSlice(items), nativeRef(n), 6n, "Reset cover", Model.loading);
    } else if (Desktop.album_menu_place) {
        Desktop.AddItem(nativeSlice(items), nativeRef(n), 7n, "Edit area", Model.loading);
    } else {
        Desktop.AddItem(nativeSlice(items), nativeRef(n), 7n, "Edit search", Model.loading);
    }
    Desktop.AddSep(nativeSlice(items), nativeRef(n));
    let pin_lbl = (Desktop.album_menu_place ? Desktop.album_menu_pinned ? "Unpin place" : "Pin place" : ((Desktop.album_menu_pinned ? "Unpin album" : "Pin album")));
    Desktop.AddItem(nativeSlice(items), nativeRef(n), 8n, pin_lbl, Model.loading);
    if (!Desktop.album_menu_smart) {
        Desktop.AddItem(nativeSlice(items), nativeRef(n), 9n, (Desktop.album_menu_archived ? "Unarchive album" : "Archive album"), Model.loading);
        Desktop.AddItem(nativeSlice(items), nativeRef(n), 10n, (Desktop.album_menu_hidden ? "Unhide album" : "Hide album"), Model.loading);
        if (!Desktop.album_menu_hidden) {
            Desktop.AddItem(nativeSlice(items), nativeRef(n), 11n, "Auto-add people", Model.loading);
        }
    }
    if (!Desktop.album_menu_hidden) {
        Desktop.AddItem(nativeSlice(items), nativeRef(n), 12n, "View on map", Model.loading);
        Desktop.AddItem(nativeSlice(items), nativeRef(n), 13n, "Guest view", Desktop.album_menu_count === 0n || Model.loading);
    }
    Desktop.AddSep(nativeSlice(items), nativeRef(n));
    let del_lbl = (Desktop.album_menu_place ? "Delete place" : ((Desktop.album_menu_smart ? "Delete smart album" : "Delete album")));
    Desktop.AddItem(nativeSlice(items), nativeRef(n), 14n, del_lbl, Model.loading);
    let props: ContextMenu.Props = nativeInit<ContextMenu.Props>({});
    props.key = 9950n;
    props.id = 9950n;
    props.open = true;
    props.x = Desktop.album_menu_x;
    props.y = Desktop.album_menu_y;
    props.escape = escape;
    props.scale = 1.0;
    let result = <ContextMenuView session={session} props={props} items={nativeSlice(items, 0n, n)}/>;
    if (!result.open) {
        Desktop.album_menu_open = false;
    }
    if (result.activated_id <= 0n) {
        return;
    }
    let chosen = result.activated_id;
    if (chosen === 1n) {
        Model.ClearSelection();
        Model.search_focused = false;
        Desktop.search_blur = true;
        Model.Set(nativeSlice(Model.album), target);
        Model.view = (Desktop.album_menu_hidden ? "hidden" : "photos");
        Model.offset = 0n;
        Model.scroll = 0n;
        Model.Request();
    } else if (chosen === 2n) {
        Model.BeginAlbumSlideshow(target);
    } else if (chosen === 3n) {
        Model.BeginAlbumEdit("album_rename", target, (Desktop.album_menu_place ? "Rename place" : "Rename album"), target, "New name; originals and other albums stay intact");
    } else if (chosen === 4n) {
        Model.BeginAlbumEdit("album_description", target, "Album description", TextUntilNul(nativeSlice(Desktop.album_menu_desc)), "Describe this album");
    } else if (chosen === 5n) {
        Model.BeginCoverPick(target);
    } else if (chosen === 6n) {
        Model.ApplyAlbum("album_cover", target, "");
    } else if (chosen === 7n) {
        let filter = TextUntilNul(nativeSlice(Desktop.album_menu_filter));
        if (Desktop.album_menu_place) {
            let area = (filter.count >= 5n ? nativeSlice(filter, 5n) : filter);
            Model.BeginAlbumEdit("place_update", target, "Edit place area", area, "Latitude, longitude, radius in kilometres (0.001 to 20040)");
        } else {
            Model.BeginAlbumEdit("album_filter", target, "Edit smart album search", filter, "Combine filters");
        }
    } else if (chosen === 8n) {
        Model.ApplyAlbum("album_pinned", target);
    } else if (chosen === 9n) {
        Model.ApplyAlbum("album_archived", target);
    } else if (chosen === 10n) {
        Model.ApplyAlbum("album_hidden", target);
    } else if (chosen === 11n) {
        Model.ClearSelection();
        Model.ApplyAlbum("auto_people_begin", target);
    } else if (chosen === 12n) {
        Model.Set(nativeSlice(Model.album), target);
        Model.OpenMap();
    } else if (chosen === 13n) {
        Model.BeginAlbumGuest(target);
    } else if (chosen === 14n) {
        Desktop.RequestAlbumDelete(target, Desktop.album_menu_count, Desktop.album_menu_smart, Desktop.album_menu_place);
    }
}

function FillBox(session: Session, key: u64, bounds: Rectangle, fill: Color, radius: float32 = 0.0, border: Color = nativeInit<Color>({r: 0n, g: 0n, b: 0n, a: 0n})): void {
    let box: Box.Props = nativeInit<Box.Props>({});
    box.key = key;
    box.bounds = bounds;
    box.fill = fill;
    box.radius = radius;
    box.border = border;
    <BoxView session={session} props={box}/>;
}

function IconAt(session: Session, key: u64, shape: string, bounds: Rectangle, color: Color): void {
    let props: SvgIcon.Props = nativeInit<SvgIcon.Props>({});
    props.bounds = bounds;
    props.shape = shape;
    props.color = color;
    <SvgIconView session={session} props={props}/>;
}

function Label(session: Session, key: u64, value: string, bounds: Rectangle, font: s32 = 14n, class_name: s32 = 0n, ellipsis: boolean = true): void {
    let props: Text.Props = nativeInit<Text.Props>({});
    props.key = key;
    props.text = value;
    props.bounds = bounds;
    props.size = font;
    props.class_name = class_name;
    props.wrap = (ellipsis ? Text.Wrap.TextWrapEllipsis : Text.Wrap.TextWrapNone);
    <TextWidget session={session} props={props}/>;
}

function LabelWrapped(session: Session, key: u64, value: string, bounds: Rectangle, font: s32 = 14n, class_name: s32 = 0n): void {
    let props: Text.Props = nativeInit<Text.Props>({});
    props.key = key;
    props.text = value;
    props.bounds = bounds;
    props.size = font;
    props.class_name = class_name;
    props.wrap = Text.Wrap.TextWrapAuto;
    <TextWidget session={session} props={props}/>;
}

function Action(session: Session, id: s32, label: string, bounds: Rectangle, enabled: boolean = true, class_name: s32 = EnteTheme.ClassSubtleBtn, icon_shape: string = "", align_start: boolean = false, icon_only: boolean = false): boolean {
    Desktop.Record(id, label, bounds, enabled && !Model.busy);
    let props: Button.Props = nativeInit<Button.Props>({});
    props.key = u64(id);
    props.id = id;
    props.bounds = bounds;
    props.label = label;
    props.class_name = class_name;
    props.icon_shape = icon_shape;
    props.icon_only = icon_only;
    props.disabled = !enabled || Model.busy;
    if (align_start) {
        props.content_alignment = ContentAlignment.ContentAlignmentStart;
    }
    return <ButtonView session={session} props={props}/>;
}

function PhotoHit(session: Session, id: s32, name: string, bounds: Rectangle): boolean {
    Desktop.Record(id, name, bounds, !Model.busy);
    let props: Button.Props = nativeInit<Button.Props>({});
    props.key = u64(id);
    props.id = id;
    props.bounds = bounds;
    props.class_name = EnteTheme.ClassOverlayBtn;
    props.disabled = Model.busy;
    return <ButtonView session={session} props={props}/>;
}

function ImageAt(session: Session, key: u64, path: string, alt: string, bounds: Rectangle, cover: boolean = false, radius: float32 = 0.0): void {
    if (path === "") {
        return;
    }
    let props: Image.Props = nativeInit<Image.Props>({});
    props.key = key;
    props.asset_path = path;
    props.alt_text = alt;
    props.bounds = bounds;
    props.fit = (cover ? Image.ImageFit.ImageFitCover : Image.ImageFit.ImageFitContain);
    props.smooth = true;
    props.radius = radius;
    <ImageView session={session} props={props}/>;
}

function Field(session: Session, bounds: Rectangle, is_search: boolean, key: s32, modifiers: s32, typed: string): boolean {
    let props: TextField.Props = nativeInit<TextField.Props>({});
    props.key = (is_search ? 40n : 41n);
    props.focus_id = (is_search ? 40n : 41n);
    props.bounds = bounds;
    props.class_name = (is_search ? EnteTheme.ClassSearchField : EnteTheme.ClassModalField);
    let editing = !is_search && Model.editor !== "";
    props.label = (is_search ? "Search" : ((editing ? Model.editor_title : "Import folder")));
    props.placeholder = (is_search ? Model.view === "albums" ? "Search albums..." : "Search photos, albums, dates, places..." : ((Model.editor === "import" ? "/path/to/photo/folder" : ((editing ? Model.editor_hint : "Path to a local folder")))));
    let text: Vec<u8> = nativeInit<Vec<u8>>({});
    BuilderPrint(nativeRef(text), "%", (is_search ? TextUntilNul(nativeSlice(Model.search)) : ((editing ? TextUntilNul(nativeSlice(Model.edit_value)) : TextUntilNul(nativeSlice(Model.input))))));
    let field_value = BuilderFinish(text);
    props.value = field_value;
    let mask = Desktop.Zero1025u8();
    if (editing && Model.Secret()) {
        props.secure = true;
        let chars: s32 = s32(0n);
        for (let i = s32(0n); i <= s32(props.value.count) - 1n; i += s32(1n)) {
            if ((props.value[i] & 192n) !== 128n) {
                mask[chars] = 42n;
                chars += 1n;
            }
        }
        props.display_value = TextUntilNul(nativeSlice(mask));
    }
    props.cursor = (is_search ? Model.search_cursor : Model.cursor);
    props.anchor = (is_search ? Model.search_anchor : Model.anchor);
    props.focused = (is_search ? Model.search_focused : Model.focused);
    props.max_bytes = (is_search ? 512n : ((editing ? 8192n : 4096n)));
    if (editing && Model.Secret()) {
        props.max_bytes = 1024n;
    }
    if (props.focused) {
        props.input = TextFieldInputFor(key, modifiers, typed);
    }
    if (is_search && Desktop.search_blur) {
        props.input.blur = true;
        Desktop.search_blur = false;
    }
    let result = <ControlledTextField session={session} props={props}/>;
    Desktop.Record((is_search ? 40n : 41n), props.label, bounds, true);
    if (is_search) {
        Model.search_cursor = result.cursor;
        Model.search_anchor = result.anchor;
        Model.search_focused = result.focused;
        if (result.edit.changed) {
            Model.Edit(nativeSlice(Model.search), result.edit.start, result.edit.end, result.edit.replacement);
        }
    } else {
        Model.cursor = result.cursor;
        Model.anchor = result.anchor;
        Model.focused = result.focused;
        if (result.edit.changed) {
            if (editing) {
                Model.Edit(nativeSlice(Model.edit_value), result.edit.start, result.edit.end, result.edit.replacement);
            } else {
                Model.Edit(nativeSlice(Model.input), result.edit.start, result.edit.end, result.edit.replacement);
            }
        }
    }
    Model.Release(field_value);
    return result.committed;
}

function SelectedAction(action: string): void {
    Model.Apply(action);
}

// Ente contextual selection bar (replaces top header when selecting photos).
function SelectionHeader(session: Session, bounds: Rectangle): void {
    FillBox(session, 9010n, bounds, EnteTheme.BgSelectionBar, 0.0);
    FillBox(session, 9011n, nativeInit<Rectangle>({x: bounds.x, y: bounds.y + bounds.height - 1.0, width: bounds.width, height: 1.0}), EnteTheme.BorderHairline);
    let ready = Model.picked_count > 0n && !Model.loading;
    let y = bounds.y + 10.0;
    let lx = bounds.x + 12.0;
    if (Action(session, 45n, "Done", nativeInit<Rectangle>({x: lx, y: y, width: 36.0, height: 36.0}), true, EnteTheme.ClassIconBtn, Icons.Close(), false, true)) {
        Model.ClearSelection();
        Desktop.bulk_more_open = false;
        return;
    }
    lx += 44.0;
    let count_buf: Vec<u8> = nativeInit<Vec<u8>>({});
    BuilderPrint(nativeRef(count_buf), "% selected", Model.picked_count);
    let count_txt = BuilderFinish(count_buf);
    Label(session, 48n, count_txt, nativeInit<Rectangle>({x: lx, y: y + 8.0, width: 118.0, height: 22.0}), 15n, EnteTheme.ClassTextHeading);
    Model.Release(count_txt);
    lx += 120.0;
    if (Action(session, 46n, "Select loaded", nativeInit<Rectangle>({x: lx, y: y + 2.0, width: 108.0, height: 32.0}), true, EnteTheme.ClassFilterChip)) {
        Model.SelectLoaded();
    }
    lx += 116.0;
    if (bounds.width >= 820.0) {
        if (Action(session, 47n, "Clear", nativeInit<Rectangle>({x: lx, y: y + 2.0, width: 64.0, height: 32.0}), ready, EnteTheme.ClassFilterChip)) {
            Model.ClearSelection();
            Model.selecting = true;
        }
    }
    // Right-aligned primary Ente selection icon actions.
    let rx = bounds.x + bounds.width - 12.0;
    rx -= 38.0;
    if (Action(session, 64n, (Model.view === "trash" ? "Restore" : "Trash"), nativeInit<Rectangle>({x: rx, y: y, width: 36.0, height: 36.0}), ready, EnteTheme.ClassDangerBtn, Icons.Trash(), false, true)) {
        Model.Apply((Model.view === "trash" ? "restore" : "trash"));
    }
    rx -= 44.0;
    if (Action(session, 702n, "More", nativeInit<Rectangle>({x: rx, y: y, width: 36.0, height: 36.0}), true, (Desktop.bulk_more_open ? EnteTheme.ClassFilterChipActive : EnteTheme.ClassIconBtn), Icons.More(), false, true)) {
        Desktop.bulk_more_open = !Desktop.bulk_more_open;
    }
    rx -= 44.0;
    if (Action(session, 67n, "Export selection", nativeInit<Rectangle>({x: rx, y: y, width: 36.0, height: 36.0}), ready, EnteTheme.ClassIconBtn, Icons.Download(), false, true)) {
        Model.BeginEdit("export", "Export selected originals", "", "Destination folder; empty uses Pictures/Photos Export");
    }
    rx -= 44.0;
    if (Action(session, 69n, (Model.view === "archive" ? "Unarchive" : "Archive"), nativeInit<Rectangle>({x: rx, y: y, width: 36.0, height: 36.0}), ready, EnteTheme.ClassIconBtn, Icons.Archive(), false, true)) {
        Model.Apply("archived_set", (Model.view === "archive" ? "0" : "1"));
    }
    if (Model.view === "hidden") {
        rx -= 104.0;
        if (Action(session, 63n, "Unhide", nativeInit<Rectangle>({x: rx, y: y + 2.0, width: 96.0, height: 32.0}), ready, EnteTheme.ClassPrimaryBtn, Icons.EyeClose())) {
            Model.Apply("hidden_set", "0");
        }
    } else {
        rx -= 44.0;
        if (Action(session, 63n, "Hide", nativeInit<Rectangle>({x: rx, y: y, width: 36.0, height: 36.0}), ready, EnteTheme.ClassIconBtn, Icons.EyeClose(), false, true)) {
            Model.Apply("hidden_set", "1");
        }
    }
    rx -= 44.0;
    if (Action(session, 61n, "Favorite", nativeInit<Rectangle>({x: rx, y: y, width: 36.0, height: 36.0}), ready, EnteTheme.ClassIconBtn, Icons.Heart(), false, true)) {
        Model.Apply("favorite_set", "1");
    }
    rx -= 126.0;
    if (Action(session, 65n, "Add to album", nativeInit<Rectangle>({x: rx, y: y + 2.0, width: 118.0, height: 32.0}), ready, EnteTheme.ClassPrimaryBtn, Icons.Add())) {
        Model.BeginEdit("album_add", "Add selection to album", "", "Enter an album name");
    }
    if (Model.picked_count >= 2n && Model.picked_count <= 6n && rx - 118.0 > lx + 72.0) {
        rx -= 118.0;
        if (Action(session, 521n, "Collage", nativeInit<Rectangle>({x: rx, y: y + 2.0, width: 110.0, height: 32.0}), Model.CollageReady(), EnteTheme.ClassSubtleBtn)) {
            Model.BeginCollage();
        }
    }
}

function BulkMoreStrip(session: Session, bounds: Rectangle): void {
    FillBox(session, 9015n, bounds, EnteTheme.BgPanel, 10.0, EnteTheme.BorderHairline);
    let ready = Model.picked_count > 0n && !Model.loading;
    let bx = bounds.x + 10.0;
    let by = bounds.y + 8.0;
    let step: float32 = 122.0;
    if (Action(session, 62n, "Unfavorite", nativeInit<Rectangle>({x: bx, y: by, width: 104.0, height: 32.0}), ready, EnteTheme.ClassFilterChip)) {
        Model.Apply("favorite_set", "0");
    }
    bx += 112.0;
    if (Action(session, 66n, "Edit date", nativeInit<Rectangle>({x: bx, y: by, width: 98.0, height: 32.0}), ready, EnteTheme.ClassFilterChip, Icons.Calendar())) {
        Model.BeginEdit("taken", "Set date for selection", "", "2024-06-15 14:30:00+00:00 (UTC if no offset)");
    }
    bx += 106.0;
    if (Action(session, 214n, "Edit location", nativeInit<Rectangle>({x: bx, y: by, width: 116.0, height: 32.0}), ready, EnteTheme.ClassFilterChip, Icons.Location())) {
        Model.BeginEdit("location", "Set location for selection", "", "Latitude, longitude; leave empty to remove location");
    }
    bx += 124.0;
    if (Model.album[0n] !== 0n && Model.album_filter[0n] === 0n) {
        if (Action(session, 68n, "Remove from album", nativeInit<Rectangle>({x: bx, y: by, width: 152.0, height: 32.0}), ready, EnteTheme.ClassFilterChip)) {
            Model.Apply("album_remove", TextUntilNul(nativeSlice(Model.album)));
        }
        bx += 160.0;
    }
    if (Model.people_enabled && Model.view !== "hidden" && Model.view !== "trash" && bx + 110.0 <= bounds.x + bounds.width) {
        if (Action(session, 519n, "Tag person", nativeInit<Rectangle>({x: bx, y: by, width: 108.0, height: 32.0}), ready, EnteTheme.ClassFilterChip, Icons.User())) {
            Model.BeginEdit("person_tag", "Tag person in selection", "", "One person's name; existing names reuse that person");
        }
        bx += 116.0;
        if (bx + 150.0 <= bounds.x + bounds.width) {
            if (Action(session, 520n, "Remove person tag", nativeInit<Rectangle>({x: bx, y: by, width: 148.0, height: 32.0}), ready, EnteTheme.ClassFilterChip)) {
                Model.BeginEdit("person_untag", "Remove manual person tag", "", "One person's name; detected faces stay assigned");
            }
            bx += 156.0;
        }
    }
    if (Model.picked_count >= 2n && Model.picked_count <= 6n && bx + 116.0 <= bounds.x + bounds.width) {
        if (Action(session, 521n, "Create collage", nativeInit<Rectangle>({x: bx, y: by, width: step, height: 32.0}), Model.CollageReady(), EnteTheme.ClassFilterChip)) {
            Model.BeginCollage();
        }
    }
}

// Ente Top App Bar (clean 56px bar: menu + brand | centered search pill | import, sync, select, sort).
function TopHeader(session: Session, bounds: Rectangle, key: s32, modifiers: s32, typed: string): void {
    FillBox(session, 9001n, bounds, EnteTheme.BgHeader, 0.0);
    FillBox(session, 9002n, nativeInit<Rectangle>({x: bounds.x, y: bounds.y + bounds.height - 1.0, width: bounds.width, height: 1.0}), EnteTheme.BorderHairline);
    let y = bounds.y + 10.0;
    // Left: sidebar toggle + Ente-style emerald mark & Photos wordmark.
    if (Action(session, 701n, "Toggle sidebar", nativeInit<Rectangle>({x: bounds.x + 10.0, y: y, width: 36.0, height: 36.0}), true, EnteTheme.ClassIconBtn, Icons.Menu(), false, true)) {
        Desktop.sidebar_collapsed = !Desktop.sidebar_collapsed;
    }
    FillBox(session, 9003n, nativeInit<Rectangle>({x: bounds.x + 54.0, y: bounds.y + 16.0, width: 24.0, height: 24.0}), EnteTheme.Accent, 7.0);
    IconAt(session, 9004n, Icons.Pic(), nativeInit<Rectangle>({x: bounds.x + 58.0, y: bounds.y + 20.0, width: 16.0, height: 16.0}), nativeInit<Color>({r: 5n, g: 24n, b: 13n, a: 255n}));
    Label(session, 2n, "Photos", nativeInit<Rectangle>({x: bounds.x + 86.0, y: bounds.y + 16.0, width: 96.0, height: 26.0}), 19n, EnteTheme.ClassTextHeading);
    // Right actions (Import opens modal, Sync, Select, Sort).
    let compact = bounds.width < 880.0;
    let rx = bounds.x + bounds.width - 14.0;
    if (!Model.CatalogView() && Model.view !== "sync" && Model.view !== "map") {
        let sort_w: float32 = (compact ? 36.0 : 108.0);
        rx -= sort_w;
        let sort_label = (Model.view === "large" ? "Largest" : ((Model.view === "semantic" || Model.view === "similar" ? "Closest" : ((Model.sort === "newest" ? "Newest" : "Oldest")))));
        let sort_icon = (Model.sort === "newest" ? Icons.SortDesc() : Icons.SortAsc());
        if (Action(session, 60n, sort_label, nativeInit<Rectangle>({x: rx, y: y + 1.0, width: sort_w, height: 34.0}), !Model.loading && Model.view !== "semantic" && Model.view !== "similar" && Model.view !== "large", EnteTheme.ClassSubtleBtn, sort_icon, false, compact)) {
            Model.ToggleSort();
        }
        rx -= 8.0;
        let sel_w: float32 = 36.0;
        rx -= sel_w;
        if (Action(session, 45n, "Select", nativeInit<Rectangle>({x: rx, y: y, width: sel_w, height: 36.0}), true, EnteTheme.ClassIconBtn, Icons.Checkbox(), false, true)) {
            Model.selecting = true;
        }
        rx -= 6.0;
    }
    rx -= 36.0;
    if (Action(session, 44n, "Sync", nativeInit<Rectangle>({x: rx, y: y, width: 36.0, height: 36.0}), !Model.loading, EnteTheme.ClassIconBtn, Icons.Refresh(), false, true)) {
        Model.Request("sync");
    }
    if (Model.pending > 0n) {
        FillBox(session, 9005n, nativeInit<Rectangle>({x: rx + 25.0, y: y + 6.0, width: 7.0, height: 7.0}), EnteTheme.Accent, 4.0);
    }
    rx -= 8.0;
    let imp_w: float32 = (compact ? 36.0 : 100.0);
    rx -= imp_w;
    if (Action(session, 43n, "Import", nativeInit<Rectangle>({x: rx, y: y + 1.0, width: imp_w, height: 34.0}), !Model.loading, EnteTheme.ClassPrimaryBtn, Icons.Upload(), false, compact)) {
        Model.BeginEdit("import", "Import local folder", TextUntilNul(nativeSlice(Model.input)), "Path to a local folder; originals stay untouched and duplicates merge");
    }
    // Center: Ente rounded pill search bar.
    let search_left = bounds.x + 220.0;
    if (compact) {
        search_left = bounds.x + 168.0;
    }
    let search_right = rx - 16.0;
    let avail_w = search_right - search_left;
    if (avail_w > 540.0) {
        let extra = (avail_w - 540.0) / 2.0;
        search_left += extra;
        avail_w = 540.0;
    }
    if (avail_w >= 160.0) {
        let field_w = avail_w - 40.0;
        let search_committed = Field(session, nativeInit<Rectangle>({x: search_left, y: y - 1.0, width: field_w, height: 38.0}), true, key, modifiers, typed);
        if (Action(session, 42n, "Find", nativeInit<Rectangle>({x: search_left + field_w + 4.0, y: y, width: 36.0, height: 36.0}), true, EnteTheme.ClassIconBtn, Icons.Search(), false, true) || search_committed) {
            Model.Find();
        }
    }
}

// Ente Collapsible Left Sidebar with grouped MingCute navigation items.
function Sidebar(session: Session, bounds: Rectangle): void {
    FillBox(session, 9020n, bounds, EnteTheme.BgSidebar, 0.0);
    FillBox(session, 9021n, nativeInit<Rectangle>({x: bounds.x + bounds.width - 1.0, y: bounds.y, width: 1.0, height: bounds.height}), EnteTheme.BorderHairline);
    let x = bounds.x + 10.0;
    let w = bounds.width - 20.0;
    let y = bounds.y + 12.0;
    let compact = bounds.height < 690.0;
    let row_h: float32 = (compact ? 31.0 : 35.0);
    let row_gap: float32 = (compact ? 2.0 : 3.0);
    // Group 1: Main library
    let main_labels: [string, string, string, string, string] = ["Photos", "Albums", "Favorites", "Memories", "Videos"];
    let main_views: [string, string, string, string, string] = ["photos", "albums", "favorites", "memories", "videos"];
    let main_ids: [s32, s32, s32, s32, s32] = [10n, 11n, 12n, 19n, 13n];
    let main_icons: [string, string, string, string, string] = [Icons.Pic(), Icons.Album(), Icons.Heart(), Icons.History(), Icons.Video()];
    for (let i = s32(0n); i <= 4n; i += s32(1n)) {
        let active = Model.view === main_views[i] && (main_views[i] !== "photos" || Model.album[0n] === 0n);
        let cls: s32 = (active ? EnteTheme.ClassNavItemActive : EnteTheme.ClassNavItem);
        if (Action(session, main_ids[i], main_labels[i], nativeInit<Rectangle>({x: x, y: y, width: w, height: row_h}), true, cls, main_icons[i], true)) {
            Model.Navigate(main_views[i]);
        }
        y += row_h + row_gap;
    }
    // Group 2: Discover
    y += (compact ? 6.0 : 10.0);
    Label(session, 9022n, "DISCOVER", nativeInit<Rectangle>({x: x + 12.0, y: y, width: w - 12.0, height: 18.0}), 11n, EnteTheme.ClassTextDim);
    y += 22.0;
    let disc_labels: [string, string, string, string] = ["People", "Places", "Map", "Semantic search"];
    let disc_views: [string, string, string, string] = ["people", "places", "map", "semantic"];
    let disc_ids: [s32, s32, s32, s32] = [23n, 21n, 20n, 22n];
    let disc_icons: [string, string, string, string] = [Icons.Group(), Icons.Location(), Icons.MapIcon(), Icons.Sparkles()];
    for (let i = s32(0n); i <= 3n; i += s32(1n)) {
        let active = Model.view === disc_views[i];
        let cls: s32 = (active ? EnteTheme.ClassNavItemActive : EnteTheme.ClassNavItem);
        if (Action(session, disc_ids[i], disc_labels[i], nativeInit<Rectangle>({x: x, y: y, width: w, height: row_h}), true, cls, disc_icons[i], true)) {
            Model.Navigate(disc_views[i]);
        }
        y += row_h + row_gap;
    }
    // Group 3: Organize
    y += (compact ? 6.0 : 10.0);
    Label(session, 9023n, "ORGANIZE", nativeInit<Rectangle>({x: x + 12.0, y: y, width: w - 12.0, height: 18.0}), 11n, EnteTheme.ClassTextDim);
    y += 22.0;
    let org_labels: [string, string, string, string] = ["Uncategorized", "Archive", "Hidden", "Trash"];
    let org_views: [string, string, string, string] = ["uncategorized", "archive", "hidden", "trash"];
    let org_ids: [s32, s32, s32, s32] = [18n, 17n, 14n, 15n];
    let org_icons: [string, string, string, string] = [Icons.Inbox(), Icons.Archive(), Icons.EyeClose(), Icons.Trash()];
    for (let i = s32(0n); i <= 3n; i += s32(1n)) {
        let active = Model.view === org_views[i];
        let cls: s32 = (active ? EnteTheme.ClassNavItemActive : EnteTheme.ClassNavItem);
        if (Action(session, org_ids[i], org_labels[i], nativeInit<Rectangle>({x: x, y: y, width: w, height: row_h}), true, cls, org_icons[i], true)) {
            Model.Navigate(org_views[i]);
        }
        y += row_h + row_gap;
    }
    // Footer: Local sync + App lock + subtle private library summary
    let fy = bounds.y + bounds.height - 118.0;
    if (fy < y + 8.0) {
        fy = y + 8.0;
    }
    FillBox(session, 9024n, nativeInit<Rectangle>({x: x, y: fy - 8.0, width: w, height: 1.0}), EnteTheme.BorderHairline);
    let sync_cls: s32 = (Model.view === "sync" ? EnteTheme.ClassNavItemActive : EnteTheme.ClassNavItem);
    if (Action(session, 16n, "Local sync", nativeInit<Rectangle>({x: x, y: fy, width: w, height: 34.0}), true, sync_cls, Icons.Cloud(), true)) {
        Model.Navigate("sync");
    }
    if (Action(session, 634n, "App lock", nativeInit<Rectangle>({x: x, y: fy + 38.0, width: w, height: 34.0}), true, EnteTheme.ClassNavItem, Icons.Lock(), true)) {
        Model.BeginEdit("app_lock_settings", "App lock", "", "");
    }
    Label(session, 5n, TextUntilNul(nativeSlice(Model.summary)), nativeInit<Rectangle>({x: x + 10.0, y: fy + 78.0, width: w - 12.0, height: 18.0}), 11n, EnteTheme.ClassTextDim);
    Label(session, 3n, "Private local · Mesh only", nativeInit<Rectangle>({x: x + 10.0, y: fy + 96.0, width: w - 12.0, height: 16.0}), 11n, EnteTheme.ClassTextAccent);
}

// Ente's signature horizontal Album / Collection quick-strip above the main Photos timeline.
function AlbumStrip(session: Session, bounds: Rectangle): void {
    let card_w: float32 = 86.0;
    let thumb_s: float32 = 76.0;
    let gap: float32 = 12.0;
    let max_cards = s32((bounds.width + gap) / (card_w + gap));
    if (max_cards < 2n) {
        return;
    }
    let cx = bounds.x;
    let cy = bounds.y + 4.0;
    // Card 0: "All" active pill card
    FillBox(session, 9100n, nativeInit<Rectangle>({x: cx, y: cy, width: thumb_s, height: thumb_s}), EnteTheme.BgCard, 12.0, EnteTheme.Accent);
    if (Model.count > 0n && Model.photos[0n].thumbnail_size > 0n) {
        ImageAt(session, 9101n, Desktop.SliceText(nativeSlice(Model.photos[0n].thumbnail, 0n, Model.photos[0n].thumbnail_size)), "All photos", nativeInit<Rectangle>({x: cx + 2.0, y: cy + 2.0, width: thumb_s - 4.0, height: thumb_s - 4.0}), true, 10.0);
    } else {
        IconAt(session, 9102n, Icons.Pic(), nativeInit<Rectangle>({x: cx + 24.0, y: cy + 24.0, width: 28.0, height: 28.0}), EnteTheme.Accent);
    }
    Label(session, 9103n, "All", nativeInit<Rectangle>({x: cx, y: cy + thumb_s + 5.0, width: thumb_s, height: 18.0}), 12n, EnteTheme.ClassTextAccent);
    cx += card_w + gap;
    // Show albums from Model.catalog
    let slots = max_cards - 1n;
    let shown = Model.album_count;
    let has_more = false;
    if (shown > slots) {
        shown = slots - 1n;
        has_more = true;
    }
    let pointer = Input.PointerSample(session);
    let secondary = Input.SecondaryPointerSample(session);
    for (let i = s32(0n); i <= shown - 1n; i += s32(1n)) {
        let item = nativeRef(Model.catalog[i]);
        let thumb = TextUntilNul(nativeSlice(item.thumbnail));
        let card_rect = nativeInit<Rectangle>({x: cx, y: cy, width: thumb_s, height: thumb_s + 24.0});
        FillBox(session, u64(9110n + i * 4n), nativeInit<Rectangle>({x: cx, y: cy, width: thumb_s, height: thumb_s}), EnteTheme.BgCard, 12.0, EnteTheme.BorderHairline);
        if (thumb !== "") {
            ImageAt(session, u64(9111n + i * 4n), thumb, TextUntilNul(nativeSlice(item.name)), nativeInit<Rectangle>({x: cx + 1.0, y: cy + 1.0, width: thumb_s - 2.0, height: thumb_s - 2.0}), true, 11.0);
        } else {
            IconAt(session, u64(9112n + i * 4n), Icons.Album(), nativeInit<Rectangle>({x: cx + 25.0, y: cy + 25.0, width: 26.0, height: 26.0}), EnteTheme.Dim);
        }
        if (secondary.released && Input.PointInBounds(pointer.x, pointer.y, card_rect)) {
            Desktop.OpenAlbumMenu(item, pointer.x, pointer.y);
        }
        if (PhotoHit(session, s32(8100n + i), TextUntilNul(nativeSlice(item.name)), card_rect)) {
            Desktop.album_menu_open = false;
            Model.ClearSelection();
            Model.search_focused = false;
            Desktop.search_blur = true;
            Model.Set(nativeSlice(Model.album), TextUntilNul(nativeSlice(item.name)));
            Model.view = "photos";
            Model.offset = 0n;
            Model.scroll = 0n;
            Model.Request();
            return;
        }
        Label(session, u64(9113n + i * 4n), TextUntilNul(nativeSlice(item.name)), nativeInit<Rectangle>({x: cx, y: cy + thumb_s + 5.0, width: thumb_s + 6.0, height: 18.0}), 12n, EnteTheme.ClassTextMuted);
        cx += card_w + gap;
    }
    if (has_more) {
        FillBox(session, 9190n, nativeInit<Rectangle>({x: cx, y: cy, width: thumb_s, height: thumb_s}), EnteTheme.BgPanel, 12.0, EnteTheme.BorderSubtle);
        IconAt(session, 9191n, Icons.Right(), nativeInit<Rectangle>({x: cx + 26.0, y: cy + 26.0, width: 24.0, height: 24.0}), EnteTheme.Muted);
        if (PhotoHit(session, 8199n, "All albums", nativeInit<Rectangle>({x: cx, y: cy, width: thumb_s, height: thumb_s + 24.0}))) {
            Model.Navigate("albums");
            return;
        }
        Label(session, 9192n, "All albums", nativeInit<Rectangle>({x: cx, y: cy + thumb_s + 5.0, width: thumb_s + 6.0, height: 18.0}), 12n, EnteTheme.ClassTextMuted);
    }
}

// Centered Ente modal overlay for text/password/import/confirm prompts.
function ModalDialog(session: Session, viewport: Rectangle, key: s32, modifiers: s32, typed: string): void {
    FillBox(session, 9400n, viewport, EnteTheme.Scrim);
    let modal_w: float32 = 480.0;
    if (viewport.width - 48.0 < modal_w) {
        modal_w = viewport.width - 48.0;
    }
    if (modal_w < 280.0) {
        modal_w = 280.0;
    }
    let modal_h: float32 = 248.0;
    let mx = viewport.x + (viewport.width - modal_w) / 2.0;
    let my = viewport.y + (viewport.height - modal_h) / 2.0;
    FillBox(session, 9401n, nativeInit<Rectangle>({x: mx, y: my, width: modal_w, height: modal_h}), EnteTheme.BgPanel, 14.0, EnteTheme.BorderSubtle);
    Label(session, 91n, Model.editor_title, nativeInit<Rectangle>({x: mx + 22.0, y: my + 20.0, width: modal_w - 72.0, height: 30.0}), 19n, EnteTheme.ClassTextHeading);
    if (Action(session, 9402n, "Close", nativeInit<Rectangle>({x: mx + modal_w - 48.0, y: my + 16.0, width: 32.0, height: 32.0}), !Model.loading, EnteTheme.ClassIconBtn, Icons.Close(), false, true) || key === Input.KeyEscape) {
        if (Model.editor === "video_trim") {
            Model.editor = "video";
            Model.focused = false;
        } else {
            Model.CancelEditor();
        }
        return;
    }
    let committed = Field(session, nativeInit<Rectangle>({x: mx + 22.0, y: my + 66.0, width: modal_w - 44.0, height: 44.0}), false, key, modifiers, typed);
    LabelWrapped(session, 92n, Model.editor_hint, nativeInit<Rectangle>({x: mx + 22.0, y: my + 120.0, width: modal_w - 44.0, height: 44.0}), 12n, EnteTheme.ClassTextMuted);
    if (!Desktop.IsIdleMessage(TextUntilNul(nativeSlice(Model.message)))) {
        Label(session, 9403n, TextUntilNul(nativeSlice(Model.message)), nativeInit<Rectangle>({x: mx + 22.0, y: my + 162.0, width: modal_w - 44.0, height: 20.0}), 12n, EnteTheme.ClassTextAccent);
    }
    let save_label = (Model.editor === "import" ? "Import" : "Save");
    if (Action(session, 93n, save_label, nativeInit<Rectangle>({x: mx + modal_w - 116.0, y: my + modal_h - 54.0, width: 94.0, height: 36.0}), Model.AppLockReady(), EnteTheme.ClassPrimaryBtn) || (committed && Model.AppLockReady())) {
        Model.SaveEditor();
    }
    if (Action(session, 94n, "Cancel", nativeInit<Rectangle>({x: mx + modal_w - 220.0, y: my + modal_h - 54.0, width: 94.0, height: 36.0}), !Model.loading, EnteTheme.ClassSubtleBtn)) {
        if (Model.editor === "video_trim") {
            Model.editor = "video";
            Model.focused = false;
        } else {
            Model.CancelEditor();
        }
    }
}

function CollageEditor(session: Session, body: Rectangle): void {
    let x = body.x;
    let y = body.y;
    let width = body.width;
    let step = (width - 24.0) / 4.0;
    Label(session, 531n, "Create collage", nativeInit<Rectangle>({x: x, y: y, width: width, height: 32.0}), 22n, EnteTheme.ClassTextHeading);
    let ready = Collage.active && (!Model.loading || (Model.collage_request && Model.collage_checking));
    let layouts: [string, string, string, string] = ["Grid layout", "Rows layout", "Columns layout", "Leading photo"];
    let shapes: [string, string, string] = ["Square", "Landscape", "Portrait"];
    if (Action(session, 522n, layouts[Collage.layout], nativeInit<Rectangle>({x: x, y: y + 42.0, width: step, height: 36.0}), ready)) {
        Collage.layout = (Collage.layout + 1n) % 4n;
    }
    if (Action(session, 523n, shapes[Collage.shape], nativeInit<Rectangle>({x: x + step + 8.0, y: y + 42.0, width: step, height: 36.0}), ready)) {
        Collage.shape = (Collage.shape + 1n) % 3n;
    }
    if (Action(session, 524n, (Collage.swapping ? "Cancel swapping" : "Swap photos"), nativeInit<Rectangle>({x: x + 2.0 * (step + 8.0), y: y + 42.0, width: step, height: 36.0}), ready)) {
        Collage.SwapMode();
    }
    if (Action(session, 525n, "Save copy", nativeInit<Rectangle>({x: x + 3.0 * (step + 8.0), y: y + 42.0, width: step, height: 36.0}), ready, EnteTheme.ClassPrimaryBtn)) {
        Model.CollageRequest("collage_save");
    }
    if (Action(session, 526n, "Previous photo", nativeInit<Rectangle>({x: x, y: y + 86.0, width: step, height: 36.0}), ready)) {
        Collage.Choose(-1n);
    }
    if (Action(session, 527n, "Next photo", nativeInit<Rectangle>({x: x + step + 8.0, y: y + 86.0, width: step, height: 36.0}), ready)) {
        Collage.Choose(1n);
    }
    if (Action(session, 528n, "Zoom +", nativeInit<Rectangle>({x: x + 2.0 * (step + 8.0), y: y + 86.0, width: step, height: 36.0}), ready)) {
        Collage.Zoom(25n);
    }
    if (Action(session, 529n, "Zoom -", nativeInit<Rectangle>({x: x + 3.0 * (step + 8.0), y: y + 86.0, width: step, height: 36.0}), ready)) {
        Collage.Zoom(-25n);
    }
    if (Action(session, 530n, "Cancel", nativeInit<Rectangle>({x: x, y: y + 130.0, width: 94.0, height: 36.0}))) {
        Model.CancelEditor();
        return;
    }
    if (Action(session, 532n, "Reset frame", nativeInit<Rectangle>({x: x + 104.0, y: y + 130.0, width: 132.0, height: 36.0}), ready)) {
        Collage.Reset();
    }
    Label(session, 533n, (Collage.swapping ? "Tap two photos to swap their positions; tap the first again to cancel" : "Drag a photo to frame it; use the wheel or Zoom to magnify"), nativeInit<Rectangle>({x: x + 248.0, y: y + 136.0, width: width - 248.0, height: 26.0}), 13n, EnteTheme.ClassTextMuted);
    let canvas = nativeInit<Rectangle>({x: x, y: y + 176.0, width: width, height: body.height - 176.0});
    const preview = Collage.Preview(session, canvas, ready);
    if (preview.visible) {
        FillBox(session, 5600000n, preview.bounds, EnteTheme.White);
        for (let tileIndex = s32(0); tileIndex < Collage.count; tileIndex += s32(1)) {
            const item = preview.tiles[tileIndex];
            if (item.path === "") {
                continue;
            }
            <ImageView session={session} props={{key: u64(5600100n + tileIndex), asset_path: item.path,
                alt_text: "Collage photo tile", bounds: item.bounds, fit: Image.ImageFit.ImageFitStretch, source: item.source}}/>;
            if (item.selected) {
                <BoxView session={session} props={{key: u64(5600200n + tileIndex), bounds: item.bounds,
                    border: {r: 70n, g: 150n, b: 240n, a: 255n}}}/>;
            }
        }
    }
    Desktop.Record(534n, "Collage area", canvas, ready);
}

function ImageEditor(session: Session, body: Rectangle): void {
    let x = body.x;
    let y = body.y;
    let width = body.width;
    Label(session, 250n, "Edit photo", nativeInit<Rectangle>({x: x, y: y, width: width - 160.0, height: 32.0}), 22n, EnteTheme.ClassTextHeading);
    let step = (width - 24.0) / 4.0;
    let ready = !Model.loading;
    if (Action(session, 364n, "Custom crop", nativeInit<Rectangle>({x: x + width - 150.0, y: y, width: 150.0, height: 36.0}), ready)) {
        Model.BeginCrop(false);
    }
    if (Action(session, 251n, "Rotate right", nativeInit<Rectangle>({x: x, y: y + 44.0, width: step, height: 36.0}), ready)) {
        Model.ImageChange(0n, 90n);
    }
    if (Action(session, 252n, (Model.image_adjustments[1n] === 0n ? "Flip horizontal" : "Undo horizontal"), nativeInit<Rectangle>({x: x + step + 8.0, y: y + 44.0, width: step, height: 36.0}), ready)) {
        Model.ImageChange(1n, 1n);
    }
    if (Action(session, 253n, (Model.image_adjustments[2n] === 0n ? "Flip vertical" : "Undo vertical"), nativeInit<Rectangle>({x: x + 2.0 * (step + 8.0), y: y + 44.0, width: step, height: 36.0}), ready)) {
        Model.ImageChange(2n, 1n);
    }
    let crop_labels: [string, string, string, string, string] = ["Crop: original", "Crop: square", "Crop: 4:3", "Crop: 16:9", "Crop: custom"];
    if (Action(session, 254n, crop_labels[Model.image_adjustments[6n]], nativeInit<Rectangle>({x: x + 3.0 * (step + 8.0), y: y + 44.0, width: step, height: 36.0}), ready)) {
        Model.ImageChange(6n, 1n);
    }
    ImageAt(session, 5000000n, TextUntilNul(nativeSlice(Model.edit_preview)), "Preview of edited photo", nativeInit<Rectangle>({x: x, y: y + 92.0, width: width, height: body.height - 290.0}));
    let captions: [string, string, string] = ["Brightness", "Contrast", "Saturation"];
    let unit = (width - 24.0) / 3.0;
    for (let i = s32(0n); i <= 2n; i += s32(1n)) {
        let bx = x + float32(i) * (unit + 12.0);
        let by = y + body.height - 184.0;
        let caption: Vec<u8> = nativeInit<Vec<u8>>({});
        BuilderPrint(nativeRef(caption), "% · % / 100", captions[i], Model.image_adjustments[i + 3n]);
        let value = BuilderFinish(caption);
        Label(session, u64(260n + i), value, nativeInit<Rectangle>({x: bx, y: by, width: unit, height: 22.0}), 13n, EnteTheme.ClassTextMuted);
        Model.Release(value);
        if (Action(session, s32(270n + i * 2n), "-", nativeInit<Rectangle>({x: bx, y: by + 28.0, width: (unit - 8.0) / 2.0, height: 36.0}), ready && Model.image_adjustments[i + 3n] > 0n)) {
            Model.ImageChange(s32(i) + 3n, -10n);
        }
        if (Action(session, s32(271n + i * 2n), "+", nativeInit<Rectangle>({x: bx + (unit + 8.0) / 2.0, y: by + 28.0, width: (unit - 8.0) / 2.0, height: 36.0}), ready && Model.image_adjustments[i + 3n] < 200n)) {
            Model.ImageChange(s32(i) + 3n, 10n);
        }
    }
    Label(session, 280n, "Saves a separate PNG copy; your original stays intact.", nativeInit<Rectangle>({x: x, y: y + body.height - 94.0, width: width, height: 24.0}), 13n, EnteTheme.ClassTextDim);
    if (Action(session, 281n, "Reset", nativeInit<Rectangle>({x: x, y: y + body.height - 56.0, width: unit, height: 38.0}), ready)) {
        Model.ImageReset();
    }
    if (Action(session, 282n, "Save copy", nativeInit<Rectangle>({x: x + unit + 12.0, y: y + body.height - 56.0, width: unit, height: 38.0}), ready && Model.ImageChanged(), EnteTheme.ClassPrimaryBtn)) {
        Model.ImageRequest("image_save");
    }
    if (Action(session, 283n, "Cancel", nativeInit<Rectangle>({x: x + 2.0 * (unit + 12.0), y: y + body.height - 56.0, width: unit, height: 38.0}), ready)) {
        Model.Apply("image_close");
    }
}

function VideoEditor(session: Session, body: Rectangle): void {
    let x = body.x;
    let y = body.y;
    let width = body.width;
    let unit = (width - 24.0) / 3.0;
    let ready = !Model.loading && Model.video_duration > 0n && Model.video_job[0n] === 0n;
    Label(session, 331n, "Edit video", nativeInit<Rectangle>({x: x, y: y, width: width - 160.0, height: 32.0}), 22n, EnteTheme.ClassTextHeading);
    if (Action(session, 365n, "Custom crop", nativeInit<Rectangle>({x: x + width - 150.0, y: y, width: 150.0, height: 36.0}), ready)) {
        Model.BeginCrop(true);
    }
    if (Action(session, 332n, "Trim", nativeInit<Rectangle>({x: x, y: y + 44.0, width: unit, height: 36.0}), ready)) {
        Model.VideoTrim();
    }
    if (Action(session, 333n, "Rotate right", nativeInit<Rectangle>({x: x + unit + 12.0, y: y + 44.0, width: unit, height: 36.0}), ready)) {
        Model.VideoChange(2n);
    }
    let crops: [string, string, string, string, string, string, string] = ["Crop: original", "Crop: square", "Crop: 4:3", "Crop: 16:9", "Crop: 9:16", "Crop: 3:4", "Crop: custom"];
    if (Action(session, 334n, crops[Model.video_adjustments[3n]], nativeInit<Rectangle>({x: x + 2.0 * (unit + 12.0), y: y + 44.0, width: unit, height: 36.0}), ready)) {
        Model.VideoChange(3n);
    }
    ImageAt(session, 5100000n, TextUntilNul(nativeSlice(Model.edit_preview)), "Edited video frame at trim start", nativeInit<Rectangle>({x: x, y: y + 92.0, width: width, height: body.height - 254.0}));
    let text: Vec<u8> = nativeInit<Vec<u8>>({});
    BuilderPrint(nativeRef(text), "% to % seconds · % seconds · rotation % degrees", float64(Model.video_adjustments[0n]) / 1000.0, float64(Model.video_adjustments[1n]) / 1000.0, float64(Model.video_adjustments[1n] - Model.video_adjustments[0n]) / 1000.0, Model.video_adjustments[2n]);
    let value = BuilderFinish(text);
    Label(session, 335n, value, nativeInit<Rectangle>({x: x, y: y + body.height - 152.0, width: width, height: 26.0}), 14n, EnteTheme.ClassTextMuted);
    Model.Release(value);
    Label(session, 336n, "Frame preview at trim start; use Custom crop to choose an area.", nativeInit<Rectangle>({x: x, y: y + body.height - 118.0, width: width, height: 24.0}), 13n, EnteTheme.ClassTextDim);
    Label(session, 337n, "Saves a separate MP4 copy with audio; your original stays intact.", nativeInit<Rectangle>({x: x, y: y + body.height - 86.0, width: width, height: 24.0}), 13n, EnteTheme.ClassTextDim);
    if (Action(session, 338n, "Reset", nativeInit<Rectangle>({x: x, y: y + body.height - 48.0, width: unit, height: 38.0}), ready)) {
        Model.video_adjustments = [0n, Model.video_duration, 0n, 0n];
        Model.video_crop = [0n, 0n, 10000n, 10000n];
        Model.VideoRequest();
    }
    if (Action(session, 339n, "Save copy", nativeInit<Rectangle>({x: x + unit + 12.0, y: y + body.height - 48.0, width: unit, height: 38.0}), ready && Model.VideoChanged(), EnteTheme.ClassPrimaryBtn)) {
        Model.VideoRequest("video_save");
    }
    if (Action(session, 340n, "Cancel", nativeInit<Rectangle>({x: x + 2.0 * (unit + 12.0), y: y + body.height - 48.0, width: unit, height: 38.0}), !Model.loading)) {
        if (Model.video_job[0n] !== 0n) {
            Model.Apply("video_cancel");
        } else {
            Model.Apply("image_close");
        }
    }
}

function CropShade(session: Session, key: u64, bounds: Rectangle): void {
    if (bounds.width <= 0.0 || bounds.height <= 0.0) {
        return;
    }
    FillBox(session, key, bounds, nativeInit<Color>({r: 0n, g: 0n, b: 0n, a: 165n}));
}

function CropEditor(session: Session, body: Rectangle): void {
    let x = body.x;
    let y = body.y;
    let width = body.width;
    Label(session, 366n, "Custom crop", nativeInit<Rectangle>({x: x, y: y, width: width, height: 32.0}), 22n, EnteTheme.ClassTextHeading);
    Label(session, 367n, "Drag across the preview to choose the area to keep.", nativeInit<Rectangle>({x: x, y: y + 38.0, width: width, height: 24.0}), 13n, EnteTheme.ClassTextMuted);
    let canvas = nativeInit<Rectangle>({x: x, y: y + 76.0, width: width, height: body.height - 150.0});
    if (Model.edit_width > 0n && Model.edit_height > 0n && canvas.height > 0.0) {
        let scale = canvas.width / float32(Model.edit_width);
        if (canvas.height / float32(Model.edit_height) < scale) {
            scale = canvas.height / float32(Model.edit_height);
        }
        let shown = nativeInit<Rectangle>({x: canvas.x + (canvas.width - float32(Model.edit_width) * scale) / 2.0, y: canvas.y + (canvas.height - float32(Model.edit_height) * scale) / 2.0, width: float32(Model.edit_width) * scale, height: float32(Model.edit_height) * scale});
        ImageAt(session, 5200000n, TextUntilNul(nativeSlice(Model.edit_preview)), "Choose a custom crop", shown);
        let pointer = Input.PointerSample(session);
        if (!Model.loading) {
            let px = Crop.CropCoordinate(pointer.x, shown.x, shown.width);
            let py = Crop.CropCoordinate(pointer.y, shown.y, shown.height);
            if (pointer.pressed && Input.PointInBounds(pointer.x, pointer.y, shown)) {
                Model.crop_dragging = true;
                Model.crop_anchor_x = px;
                Model.crop_anchor_y = py;
            }
            if (Model.crop_dragging && (pointer.down || pointer.released)) {
                let left = (px < Model.crop_anchor_x ? px : Model.crop_anchor_x);
                let top = (py < Model.crop_anchor_y ? py : Model.crop_anchor_y);
                let cw = px - Model.crop_anchor_x;
                let ch = py - Model.crop_anchor_y;
                if (cw < 0n) {
                    cw = -cw;
                }
                if (ch < 0n) {
                    ch = -ch;
                }
                if (cw > 0n && ch > 0n) {
                    Model.crop_candidate = [left, top, cw, ch];
                }
            }
            if (pointer.released || !pointer.down) {
                Model.crop_dragging = false;
            }
        }
        let left = shown.x + shown.width * float32(Model.crop_candidate[0n]) / 10000.0;
        let top = shown.y + shown.height * float32(Model.crop_candidate[1n]) / 10000.0;
        let cw = shown.width * float32(Model.crop_candidate[2n]) / 10000.0;
        let ch = shown.height * float32(Model.crop_candidate[3n]) / 10000.0;
        CropShade(session, 368n, nativeInit<Rectangle>({x: shown.x, y: shown.y, width: shown.width, height: top - shown.y}));
        CropShade(session, 369n, nativeInit<Rectangle>({x: shown.x, y: top + ch, width: shown.width, height: shown.y + shown.height - top - ch}));
        CropShade(session, 370n, nativeInit<Rectangle>({x: shown.x, y: top, width: left - shown.x, height: ch}));
        CropShade(session, 371n, nativeInit<Rectangle>({x: left + cw, y: top, width: shown.x + shown.width - left - cw, height: ch}));
        FillBox(session, 372n, nativeInit<Rectangle>({x: left, y: top, width: cw, height: ch}), nativeInit<Color>({r: 0n, g: 0n, b: 0n, a: 0n}), 0.0, EnteTheme.Accent);
        Desktop.Record(373n, "Crop area", shown, !Model.loading);
    }
    let step = (width - 24.0) / 3.0;
    let by = y + body.height - 56.0;
    if (Action(session, 374n, "Use crop", nativeInit<Rectangle>({x: x, y: by, width: step, height: 38.0}), !Model.loading && Crop.CropValid(nativeSlice(Model.crop_candidate)), EnteTheme.ClassPrimaryBtn)) {
        Model.FinishCrop(true);
    }
    if (Action(session, 375n, "Full image", nativeInit<Rectangle>({x: x + step + 12.0, y: by, width: step, height: 38.0}), !Model.loading)) {
        Model.crop_candidate = [0n, 0n, 10000n, 10000n];
    }
    if (Action(session, 376n, "Cancel", nativeInit<Rectangle>({x: x + 2.0 * (step + 12.0), y: by, width: step, height: 38.0}), !Model.loading)) {
        Model.FinishCrop(false);
    }
}

function PlaybackTime(value: s64): string {
    let seconds = value / 1000n;
    let out: Vec<u8> = nativeInit<Vec<u8>>({});
    BuilderPrint(nativeRef(out), "%:", seconds / 60n);
    if (seconds % 60n < 10n) {
        BuilderPrint(nativeRef(out), "0");
    }
    BuilderPrint(nativeRef(out), "%", seconds % 60n);
    return BuilderFinish(out);
}

function ViewerControls(session: Session, image: string, bounds: Rectangle, canvas: Rectangle, ready: boolean): void {
    let step = (bounds.width - 32.0) / 5.0;
    if (Action(session, 380n, "Zoom +", nativeInit<Rectangle>({x: bounds.x, y: bounds.y, width: step, height: 36.0}), ready, EnteTheme.ClassSubtleBtn, Icons.ZoomIn())) {
        Viewer.ChangeZoom(1.5);
    }
    if (Action(session, 381n, "Zoom -", nativeInit<Rectangle>({x: bounds.x + step + 8.0, y: bounds.y, width: step, height: 36.0}), ready, EnteTheme.ClassSubtleBtn, Icons.ZoomOut())) {
        Viewer.ChangeZoom(1.0 / 1.5);
    }
    if (Action(session, 382n, "Fit", nativeInit<Rectangle>({x: bounds.x + 2.0 * (step + 8.0), y: bounds.y, width: step, height: 36.0}), ready, EnteTheme.ClassSubtleBtn)) {
        Viewer.Fit();
    }
    let photo = nativeRef(Model.photos[Model.selected]);
    let pixel_label = (Viewer.OriginalResolution(image, photo.width, photo.height) ? "1:1" : "Preview 1:1");
    if (Action(session, 383n, pixel_label, nativeInit<Rectangle>({x: bounds.x + 3.0 * (step + 8.0), y: bounds.y, width: step, height: 36.0}), ready, EnteTheme.ClassSubtleBtn)) {
        Viewer.PixelSize(image, canvas);
    }
    if (Action(session, 384n, (Viewer.expanded ? "Return" : "Expand"), nativeInit<Rectangle>({x: bounds.x + 4.0 * (step + 8.0), y: bounds.y, width: step, height: 36.0}), ready, EnteTheme.ClassSubtleBtn)) {
        Viewer.expanded = !Viewer.expanded;
        Viewer.dragging = false;
    }
}

// Ente Immersive Full-Window Photo Viewer / Lightbox with collapsible right Info panel.
function PhotoLightbox(session: Session, viewport: Rectangle): void {
    let photo = nativeRef(Model.photos[Model.selected]);
    let is_photo = Desktop.SliceText(nativeSlice(photo.kind, 0n, photo.kind_size)) === "photo";
    let is_video = Desktop.SliceText(nativeSlice(photo.kind, 0n, photo.kind_size)) === "video";
    let image = (photo.display[0n] !== 0n && is_photo ? Desktop.SliceText(nativeSlice(photo.display, 0n, photo.display_size)) : Desktop.SliceText(nativeSlice(photo.thumbnail, 0n, photo.thumbnail_size)));
    let ready = !Model.loading && TextUntilNul(nativeSlice(Model.detail_id)) === Desktop.SliceText(nativeSlice(photo.id, 0n, photo.id_size));
    FillBox(session, 9300n, viewport, EnteTheme.BgCanvas);
    // Top translucent bar (56px)
    let bar = nativeInit<Rectangle>({x: viewport.x, y: viewport.y, width: viewport.width, height: 56.0});
    FillBox(session, 9301n, bar, nativeInit<Color>({r: 10n, g: 10n, b: 10n, a: 236n}));
    FillBox(session, 9302n, nativeInit<Rectangle>({x: bar.x, y: bar.y + bar.height - 1.0, width: bar.width, height: 1.0}), EnteTheme.BorderHairline);
    let by = bar.y + 10.0;
    if (Action(session, 50n, "Back", nativeInit<Rectangle>({x: bar.x + 12.0, y: by, width: 38.0, height: 36.0}), true, EnteTheme.ClassIconBtn, Icons.ArrowLeft(), false, true)) {
        Model.selected = -1n;
        Viewer.Reset();
        return;
    }
    Label(session, 75n, Desktop.SliceText(nativeSlice(photo.name, 0n, photo.name_size)), nativeInit<Rectangle>({x: bar.x + 60.0, y: bar.y + 9.0, width: 340.0, height: 20.0}), 14n, EnteTheme.ClassTextHeading);
    let sub: Vec<u8> = nativeInit<Vec<u8>>({});
    if (Model.detail_taken[0n] !== 0n) {
        Desktop.FormatDisplayDate(nativeRef(sub), TextUntilNul(nativeSlice(Model.detail_taken)));
    } else {
        BuilderPrint(nativeRef(sub), "%", Desktop.SliceText(nativeSlice(photo.date, 0n, photo.date_size)));
    }
    if (photo.width > 0n && photo.height > 0n) {
        BuilderPrint(nativeRef(sub), " · % × %", photo.width, photo.height);
    }
    let sub_text = BuilderFinish(sub);
    Label(session, 9303n, sub_text, nativeInit<Rectangle>({x: bar.x + 60.0, y: bar.y + 30.0, width: 340.0, height: 18.0}), 12n, EnteTheme.ClassTextMuted);
    Model.Release(sub_text);
    // Right toolbar actions in Lightbox header
    let rx = bar.x + bar.width - 14.0;
    rx -= 38.0;
    if (Action(session, 54n, (photo.trashed ? "Restore" : "Trash"), nativeInit<Rectangle>({x: rx, y: by, width: 36.0, height: 36.0}), !Model.loading, EnteTheme.ClassIconBtn, Icons.Trash(), false, true)) {
        SelectedAction((photo.trashed ? "restore" : "trash"));
    }
    rx -= 44.0;
    let info_cls: s32 = (Desktop.viewer_info_open ? EnteTheme.ClassFilterChipActive : EnteTheme.ClassIconBtn);
    if (Action(session, 700n, "Info", nativeInit<Rectangle>({x: rx, y: by, width: 36.0, height: 36.0}), true, info_cls, Icons.Info(), false, true)) {
        Desktop.viewer_info_open = !Desktop.viewer_info_open;
    }
    rx -= 44.0;
    if (is_photo) {
        if (Action(session, 215n, "Edit image", nativeInit<Rectangle>({x: rx, y: by, width: 36.0, height: 36.0}), ready && !photo.trashed, EnteTheme.ClassIconBtn, Icons.Edit(), false, true)) {
            Model.BeginImageEdit();
        }
    } else if (is_video) {
        if (Action(session, 330n, "Edit video", nativeInit<Rectangle>({x: rx, y: by, width: 36.0, height: 36.0}), ready && !photo.trashed, EnteTheme.ClassIconBtn, Icons.Edit(), false, true)) {
            Model.BeginVideoEdit();
        }
    }
    rx -= 44.0;
    let fav_icon = (photo.favorite ? Icons.HeartFilled() : Icons.Heart());
    let fav_cls: s32 = (photo.favorite ? EnteTheme.ClassFilterChipActive : EnteTheme.ClassIconBtn);
    if (Action(session, 53n, (photo.favorite ? "Unfavorite" : "Favorite"), nativeInit<Rectangle>({x: rx, y: by, width: 36.0, height: 36.0}), !Model.loading, fav_cls, fav_icon, false, true)) {
        SelectedAction("favorite");
    }
    if (is_video || photo.live) {
        rx -= 126.0;
        let play_id: s32 = (photo.live ? 370n : 350n);
        let play_lbl = (photo.live ? "Play Live" : "Play video");
        if (Action(session, play_id, play_lbl, nativeInit<Rectangle>({x: rx, y: by + 1.0, width: 116.0, height: 34.0}), ready && !photo.trashed, EnteTheme.ClassPrimaryBtn, Icons.Play())) {
            Model.BeginPlayback();
        }
    }
    // Photo canvas + optional Ente right Info Drawer
    let drawer_w: float32 = (Desktop.viewer_info_open ? viewport.width < 920.0 ? 290.0 : 348.0 : 0.0);
    let canvas = nativeInit<Rectangle>({x: viewport.x, y: viewport.y + 56.0, width: viewport.width - drawer_w, height: viewport.height - 56.0});
    let pic_pad: float32 = 16.0;
    let picture = nativeInit<Rectangle>({x: canvas.x + pic_pad, y: canvas.y + pic_pad, width: canvas.width - pic_pad * 2.0, height: canvas.height - pic_pad * 2.0 - 44.0});
    if (is_photo) {
        ViewerImage(session, 3000n, image, Desktop.SliceText(nativeSlice(photo.name, 0n, photo.name_size)), picture);
    } else {
        ImageAt(session, 3000n, image, Desktop.SliceText(nativeSlice(photo.name, 0n, photo.name_size)), picture);
    }
    // Floating Left/Right navigation chevrons
    let nav_y = canvas.y + (canvas.height - 44.0) / 2.0;
    if (Model.selected > 0n) {
        if (Action(session, 51n, "Previous", nativeInit<Rectangle>({x: canvas.x + 16.0, y: nav_y, width: 44.0, height: 44.0}), true, EnteTheme.ClassLightboxBtn, Icons.Left(), false, true)) {
            Model.Choose(Model.selected - 1n);
        }
    }
    if (Model.selected + 1n < Model.count) {
        if (Action(session, 52n, "Next", nativeInit<Rectangle>({x: canvas.x + canvas.width - 60.0, y: nav_y, width: 44.0, height: 44.0}), true, EnteTheme.ClassLightboxBtn, Icons.Right(), false, true)) {
            Model.Choose(Model.selected + 1n);
        }
    }
    // Floating compact bottom zoom pill for photos
    if (is_photo && canvas.width >= 300.0) {
        let pill_w: float32 = 248.0;
        let px = canvas.x + (canvas.width - pill_w) / 2.0;
        let py = canvas.y + canvas.height - 48.0;
        FillBox(session, 9308n, nativeInit<Rectangle>({x: px, y: py, width: pill_w, height: 38.0}), nativeInit<Color>({r: 18n, g: 18n, b: 18n, a: 224n}), 19.0, EnteTheme.BorderHairline);
        if (Action(session, 381n, "Zoom -", nativeInit<Rectangle>({x: px + 6.0, y: py + 3.0, width: 36.0, height: 32.0}), ready, EnteTheme.ClassIconBtn, Icons.ZoomOut(), false, true)) {
            Viewer.ChangeZoom(1.0 / 1.5);
        }
        if (Action(session, 382n, "Fit", nativeInit<Rectangle>({x: px + 46.0, y: py + 3.0, width: 52.0, height: 32.0}), ready, EnteTheme.ClassIconBtn)) {
            Viewer.Fit();
        }
        let pixel_label = (Viewer.OriginalResolution(image, photo.width, photo.height) ? "1:1" : "Preview 1:1");
        if (Action(session, 383n, pixel_label, nativeInit<Rectangle>({x: px + 102.0, y: py + 3.0, width: 56.0, height: 32.0}), ready, EnteTheme.ClassIconBtn)) {
            Viewer.PixelSize(image, picture);
        }
        if (Action(session, 380n, "Zoom +", nativeInit<Rectangle>({x: px + 162.0, y: py + 3.0, width: 36.0, height: 32.0}), ready, EnteTheme.ClassIconBtn, Icons.ZoomIn(), false, true)) {
            Viewer.ChangeZoom(1.5);
        }
        if (Action(session, 384n, (Viewer.expanded ? "Return" : "Expand"), nativeInit<Rectangle>({x: px + 204.0, y: py + 3.0, width: 36.0, height: 32.0}), ready, EnteTheme.ClassIconBtn, (Viewer.expanded ? Icons.Minimize() : Icons.Fullscreen()), false, true)) {
            Viewer.expanded = !Viewer.expanded;
            Viewer.dragging = false;
        }
    }
    // Right-Side Ente Info & Actions Panel
    if (Desktop.viewer_info_open) {
        let drawer = nativeInit<Rectangle>({x: viewport.x + viewport.width - drawer_w, y: viewport.y + 56.0, width: drawer_w, height: viewport.height - 56.0});
        FillBox(session, 9310n, drawer, EnteTheme.BgSidebar);
        FillBox(session, 9311n, nativeInit<Rectangle>({x: drawer.x, y: drawer.y, width: 1.0, height: drawer.height}), EnteTheme.BorderHairline);
        let sp: Scroll.Props = nativeInit<Scroll.Props>({});
        sp.key = 9312n;
        sp.bounds = drawer;
        sp.content_height = 760n;
        sp.scroll_offset = Desktop.info_scroll;
        <ScrollView session={session} props={sp} children={(sc: Scroll.ScrollResult): void => {
            Desktop.info_scroll = sc.scroll_offset;
            let ix = drawer.x + 18.0;
            let iw = drawer.width - 36.0;
            let iy = drawer.y + 18.0 - float32(Desktop.info_scroll);
            Label(session, 9313n, "Info", nativeInit<Rectangle>({x: ix, y: iy, width: iw - 36.0, height: 26.0}), 18n, EnteTheme.ClassTextHeading);
            if (Action(session, 9314n, "Close info", nativeInit<Rectangle>({x: ix + iw - 32.0, y: iy - 3.0, width: 32.0, height: 32.0}), true, EnteTheme.ClassIconBtn, Icons.Close(), false, true)) {
                Desktop.viewer_info_open = false;
            }
            iy += 38.0;
            // Caption card
            FillBox(session, 9315n, nativeInit<Rectangle>({x: ix, y: iy, width: iw, height: 68.0}), EnteTheme.BgPanel, 10.0, EnteTheme.BorderHairline);
            let cap_txt = TextUntilNul(nativeSlice(Model.detail_caption));
            Label(session, 77n, (cap_txt !== "" ? cap_txt : "Add a description..."), nativeInit<Rectangle>({x: ix + 12.0, y: iy + 10.0, width: iw - 24.0, height: 22.0}), 13n, (cap_txt !== "" ? 0n : EnteTheme.ClassTextDim));
            if (Action(session, 56n, "Caption", nativeInit<Rectangle>({x: ix + 10.0, y: iy + 34.0, width: 88.0, height: 26.0}), ready && Model.detail_caption_editable, EnteTheme.ClassFilterChip, Icons.Edit())) {
                Model.BeginEdit("caption", "Edit caption", TextUntilNul(nativeSlice(Model.detail_caption)), "Describe this photo");
            }
            iy += 82.0;
            // Details section
            Label(session, 9316n, "DETAILS", nativeInit<Rectangle>({x: ix, y: iy, width: iw, height: 18.0}), 11n, EnteTheme.ClassTextDim);
            iy += 24.0;
            Label(session, 9317n, Desktop.SliceText(nativeSlice(photo.name, 0n, photo.name_size)), nativeInit<Rectangle>({x: ix, y: iy, width: iw - 86.0, height: 22.0}), 13n, EnteTheme.ClassTextHeading);
            if (Action(session, 98n, "Rename", nativeInit<Rectangle>({x: ix + iw - 80.0, y: iy - 4.0, width: 80.0, height: 28.0}), ready, EnteTheme.ClassFilterChip)) {
                Model.BeginEdit("rename", "Rename photo", Desktop.SliceText(nativeSlice(photo.name, 0n, photo.name_size)), "File name; the original bytes stay intact");
            }
            iy += 32.0;
            let taken_buf: Vec<u8> = nativeInit<Vec<u8>>({});
            Desktop.FormatDisplayDate(nativeRef(taken_buf), TextUntilNul(nativeSlice(Model.detail_taken)));
            let taken_txt = BuilderFinish(taken_buf);
            Label(session, 76n, taken_txt, nativeInit<Rectangle>({x: ix, y: iy, width: iw - 92.0, height: 22.0}), 12n, EnteTheme.ClassTextMuted);
            Model.Release(taken_txt);
            if (Action(session, 97n, "Edit date", nativeInit<Rectangle>({x: ix + iw - 86.0, y: iy - 4.0, width: 86.0, height: 28.0}), ready, EnteTheme.ClassFilterChip)) {
                Model.BeginEdit("taken", "Edit photo date", TextUntilNul(nativeSlice(Model.detail_taken)), "Date and time; include an offset, or use UTC");
            }
            iy += 28.0;
            let meta: Vec<u8> = nativeInit<Vec<u8>>({});
            BuilderPrint(nativeRef(meta), "% × % · ", photo.width, photo.height);
            Desktop.FormatBytes(nativeRef(meta), Model.detail_size);
            let meta_txt = BuilderFinish(meta);
            Label(session, 9318n, meta_txt, nativeInit<Rectangle>({x: ix, y: iy, width: iw, height: 20.0}), 12n, EnteTheme.ClassTextDim);
            Model.Release(meta_txt);
            iy += 28.0;
            let loc_txt = TextUntilNul(nativeSlice(Model.detail_location));
            Label(session, 96n, (loc_txt !== "" ? loc_txt : "No location"), nativeInit<Rectangle>({x: ix, y: iy, width: iw, height: 20.0}), 12n, (loc_txt !== "" ? EnteTheme.ClassTextMuted : EnteTheme.ClassTextDim));
            iy += 24.0;
            let half = (iw - 8.0) / 2.0;
            if (Action(session, 216n, "Edit location", nativeInit<Rectangle>({x: ix, y: iy, width: half, height: 30.0}), ready, EnteTheme.ClassSubtleBtn, Icons.Location())) {
                Model.BeginEdit("location", "Edit photo location", TextUntilNul(nativeSlice(Model.detail_location)), "Latitude, longitude; leave empty to remove location");
            }
            if (Action(session, 420n, "Name place", nativeInit<Rectangle>({x: ix + half + 8.0, y: iy, width: half, height: 30.0}), ready && !photo.hidden && !photo.trashed && Model.detail_location[0n] !== 0n, EnteTheme.ClassSubtleBtn)) {
                Model.BeginPlace(true);
            }
            iy += 46.0;
            // Albums section
            Label(session, 9319n, "ALBUMS", nativeInit<Rectangle>({x: ix, y: iy, width: iw, height: 18.0}), 11n, EnteTheme.ClassTextDim);
            iy += 22.0;
            let alb_txt = TextUntilNul(nativeSlice(Model.detail_albums));
            Label(session, 78n, (alb_txt !== "" ? alb_txt : "Not in any album"), nativeInit<Rectangle>({x: ix, y: iy, width: iw, height: 22.0}), 13n, (alb_txt !== "" ? 0n : EnteTheme.ClassTextDim));
            iy += 26.0;
            if (Action(session, 55n, "Add to album", nativeInit<Rectangle>({x: ix, y: iy, width: half, height: 32.0}), ready, EnteTheme.ClassSubtleBtn, Icons.Add())) {
                Model.BeginEdit("album_add", "Add photo to album", "", "Enter an album name");
            }
            if (Action(session, 99n, "Remove from album", nativeInit<Rectangle>({x: ix + half + 8.0, y: iy, width: half, height: 32.0}), ready, EnteTheme.ClassSubtleBtn)) {
                Model.BeginEdit("album_remove", "Remove photo from album", TextUntilNul(nativeSlice(Model.album)), "Album name; removing membership keeps the photo");
            }
            iy += 38.0;
            if (Model.album[0n] !== 0n && Model.album_filter[0n] === 0n && ready && !photo.hidden && !photo.trashed) {
                if (Action(session, 205n, "Use as album cover", nativeInit<Rectangle>({x: ix, y: iy, width: iw, height: 32.0}), true, EnteTheme.ClassSubtleBtn)) {
                    Model.Apply("album_cover", Desktop.SliceText(nativeSlice(photo.id, 0n, photo.id_size)));
                }
                iy += 38.0;
            }
            iy += 8.0;
            // Tags & People section
            Label(session, 9320n, "TAGS & PEOPLE", nativeInit<Rectangle>({x: ix, y: iy, width: iw, height: 18.0}), 11n, EnteTheme.ClassTextDim);
            iy += 22.0;
            let tags: Vec<u8> = nativeInit<Vec<u8>>({});
            BuilderPrint(nativeRef(tags), "%", TextUntilNul(nativeSlice(Model.detail_tags)));
            if (Model.detail_people[0n] !== 0n) {
                if (Model.detail_tags[0n] !== 0n) {
                    BuilderPrint(nativeRef(tags), " · ");
                }
                BuilderPrint(nativeRef(tags), "%", TextUntilNul(nativeSlice(Model.detail_people)));
            }
            let tag_text = BuilderFinish(tags);
            Label(session, 79n, (tag_text !== "" ? tag_text : "No tags or people"), nativeInit<Rectangle>({x: ix, y: iy, width: iw, height: 22.0}), 13n, (tag_text !== "" ? EnteTheme.ClassTextMuted : EnteTheme.ClassTextDim));
            Model.Release(tag_text);
            iy += 26.0;
            if (Action(session, 57n, "Tags", nativeInit<Rectangle>({x: ix, y: iy, width: half, height: 30.0}), ready && Model.detail_tags_editable, EnteTheme.ClassSubtleBtn, Icons.Tag())) {
                Model.BeginEdit("tags", "Edit tags", TextUntilNul(nativeSlice(Model.detail_tags)), "Searchable keywords");
            }
            if (Action(session, 519n, "Tag person", nativeInit<Rectangle>({x: ix + half + 8.0, y: iy, width: half, height: 30.0}), ready && Model.people_enabled && !photo.hidden && !photo.trashed, EnteTheme.ClassSubtleBtn, Icons.User())) {
                Model.BeginEdit("person_tag", "Tag person in this item", "", "One person's name; no detected face is required");
            }
            iy += 36.0;
            if (Model.people_enabled && !photo.hidden && !photo.trashed) {
                if (Action(session, 520n, "Remove person tag", nativeInit<Rectangle>({x: ix, y: iy, width: iw, height: 30.0}), ready, EnteTheme.ClassSubtleBtn)) {
                    Model.BeginEdit("person_untag", "Remove manual person tag", "", "One person's name; detected faces stay assigned");
                }
                iy += 36.0;
            }
            iy += 8.0;
            // Tools & Quick Actions
            Label(session, 9321n, "ACTIONS", nativeInit<Rectangle>({x: ix, y: iy, width: iw, height: 18.0}), 11n, EnteTheme.ClassTextDim);
            iy += 24.0;
            if (is_photo) {
                if (Action(session, 436n, "Detect text", nativeInit<Rectangle>({x: ix, y: iy, width: half, height: 32.0}), ready && !photo.trashed, EnteTheme.ClassSubtleBtn, Icons.TextIcon())) {
                    Model.BeginText();
                }
                if (Action(session, 518n, "Detect QR", nativeInit<Rectangle>({x: ix + half + 8.0, y: iy, width: half, height: 32.0}), ready && !photo.trashed, EnteTheme.ClassSubtleBtn, Icons.Qr())) {
                    Model.BeginQR();
                }
                iy += 38.0;
                if (Action(session, 669n, (Model.semantic_enabled ? "Find similar" : "Enable ML search"), nativeInit<Rectangle>({x: ix, y: iy, width: half, height: 32.0}), ready && !photo.hidden && !photo.trashed, EnteTheme.ClassSubtleBtn, Icons.Sparkles())) {
                    if (Model.semantic_enabled) {
                        Model.SimilarPhotos();
                    } else {
                        Model.Navigate("semantic");
                    }
                }
                if (Action(session, 464n, "Jump to this day", nativeInit<Rectangle>({x: ix + half + 8.0, y: iy, width: half, height: 32.0}), ready && Model.album[0n] === 0n && !photo.hidden && !photo.trashed, EnteTheme.ClassSubtleBtn, Icons.Calendar())) {
                    Model.JumpPhoto();
                }
                iy += 38.0;
            }
            if (Action(session, 58n, (photo.hidden ? "Unhide" : "Hide"), nativeInit<Rectangle>({x: ix, y: iy, width: half, height: 32.0}), ready, EnteTheme.ClassSubtleBtn, Icons.EyeClose())) {
                SelectedAction("hidden");
            }
            if (Action(session, 95n, (photo.archived ? "Unarchive" : "Archive"), nativeInit<Rectangle>({x: ix + half + 8.0, y: iy, width: half, height: 32.0}), ready, EnteTheme.ClassSubtleBtn, Icons.Archive())) {
                SelectedAction("archived");
            }
            iy += 38.0;
            if (Action(session, 59n, "Export", nativeInit<Rectangle>({x: ix, y: iy, width: half, height: 32.0}), ready, EnteTheme.ClassSubtleBtn, Icons.Download())) {
                Model.BeginEdit("export", "Export original and metadata", "", "Destination folder; empty uses Pictures/Photos Export");
            }
            if (Action(session, 560n, "Guest view", nativeInit<Rectangle>({x: ix + half + 8.0, y: iy, width: half, height: 32.0}), !Model.loading && Model.view !== "hidden" && Model.view !== "trash", EnteTheme.ClassSubtleBtn, Icons.Lock())) {
                Model.BeginGuest();
            }
            iy += 38.0;
            if (photo.live) {
                if (Action(session, 371n, "Separate Live Photo files", nativeInit<Rectangle>({x: ix, y: iy, width: iw, height: 32.0}), ready, EnteTheme.ClassSubtleBtn)) {
                    Model.Apply("live_separate");
                }
                iy += 38.0;
            }
        }}/>;
    }
}

function OfflineMap(session: Session, body: Rectangle): void {
    let ready = !Model.loading;
    if (Action(session, 410n, "Zoom +", nativeInit<Rectangle>({x: body.x, y: body.y, width: 96.0, height: 34.0}), ready && Map.level < 18n, EnteTheme.ClassSubtleBtn, Icons.ZoomIn())) {
        Map.Zoom(true);
        Model.RefreshMap();
    }
    if (Action(session, 411n, "Zoom -", nativeInit<Rectangle>({x: body.x + 104.0, y: body.y, width: 96.0, height: 34.0}), ready && Map.level > 0n, EnteTheme.ClassSubtleBtn, Icons.ZoomOut())) {
        Map.Zoom(false);
        Model.RefreshMap();
    }
    if (Action(session, 412n, "World", nativeInit<Rectangle>({x: body.x + 208.0, y: body.y, width: 82.0, height: 34.0}), ready, EnteTheme.ClassSubtleBtn)) {
        Map.Reset();
        Model.RefreshMap();
    }
    if (Action(session, 413n, "View photos", nativeInit<Rectangle>({x: body.x + 298.0, y: body.y, width: 128.0, height: 34.0}), ready && Model.matches > 0n, EnteTheme.ClassPrimaryBtn)) {
        Model.MapGallery();
    }
    let text: Vec<u8> = nativeInit<Vec<u8>>({});
    BuilderPrint(nativeRef(text), "% located photos · %", Model.matches, (Model.album[0n] === 0n ? "Library" : TextUntilNul(nativeSlice(Model.album))));
    let value = BuilderFinish(text);
    Label(session, 414n, value, nativeInit<Rectangle>({x: body.x, y: body.y + 42.0, width: body.width, height: 22.0}), 13n, EnteTheme.ClassTextMuted);
    Model.Release(value);
    body.y = body.y + (72.0);
    body.height = body.height - (100.0);
    let picture = Map.Picture(body);
    let changed = Map.UpdatePointer(session, picture, ready);
    <ImageView session={session} props={{key: 6200000n, asset_path: Map.AssetPath(),
        alt_text: "Offline world map of photo locations", bounds: picture,
        fit: Image.ImageFit.ImageFitStretch, source: Map.SourceBounds()}}/>;
    if (changed) {
        Model.RefreshMap();
    }
    for (let i = s32(0n); i <= Map.count - 1n; i += s32(1n)) {
        let point = Map.MarkerPoint(i, picture);
        if (point.x < picture.x || point.x > picture.x + picture.width || point.y < picture.y || point.y > picture.y + picture.height) {
            continue;
        }
        let bx = point.x - 22.0;
        let by = point.y - 16.0;
        if (bx < picture.x) {
            bx = picture.x;
        }
        if (bx > picture.x + picture.width - 44.0) {
            bx = picture.x + picture.width - 44.0;
        }
        if (by < picture.y) {
            by = picture.y;
        }
        if (by > picture.y + picture.height - 32.0) {
            by = picture.y + picture.height - 32.0;
        }
        let text: Vec<u8> = nativeInit<Vec<u8>>({});
        BuilderPrint(nativeRef(text), "%", Map.MarkerCount(i));
        let label = BuilderFinish(text);
        let clicked = Action(session, 6300000n + i, label, nativeInit<Rectangle>({x: bx, y: by, width: 44.0, height: 32.0}), !Model.loading && !changed && !Map.dragged, EnteTheme.ClassPrimaryBtn);
        Model.Release(label);
        if (clicked) {
            Model.MapGallery(i);
            break;
        }
    }
    Label(session, 415n, "Offline map · wheel to zoom, drag to pan, choose a marker to browse", nativeInit<Rectangle>({x: body.x, y: body.y + body.height + 8.0, width: body.width, height: 22.0}), 12n, EnteTheme.ClassTextDim);
}

function ExpandedPhoto(session: Session, bounds: Rectangle): void {
    let photo = nativeRef(Model.photos[Model.selected]);
    let image = (photo.display[0n] !== 0n ? Desktop.SliceText(nativeSlice(photo.display, 0n, photo.display_size)) : Desktop.SliceText(nativeSlice(photo.thumbnail, 0n, photo.thumbnail_size)));
    FillBox(session, 9350n, bounds, EnteTheme.BgCanvas);
    let x = bounds.x + 12.0;
    let y = bounds.y + 12.0;
    let width = bounds.width - 24.0;
    if (Action(session, 385n, "Back", nativeInit<Rectangle>({x: x, y: y, width: 86.0, height: 36.0}), true, EnteTheme.ClassLightboxBtn, Icons.ArrowLeft())) {
        Viewer.expanded = false;
    }
    if (Action(session, 386n, "Previous", nativeInit<Rectangle>({x: x + 96.0, y: y, width: 40.0, height: 36.0}), Model.selected > 0n, EnteTheme.ClassLightboxBtn, Icons.Left(), false, true)) {
        Model.Choose(Model.selected - 1n);
    }
    if (Action(session, 387n, "Next", nativeInit<Rectangle>({x: x + 144.0, y: y, width: 40.0, height: 36.0}), Model.selected + 1n < Model.count, EnteTheme.ClassLightboxBtn, Icons.Right(), false, true)) {
        Model.Choose(Model.selected + 1n);
    }
    Label(session, 388n, Desktop.SliceText(nativeSlice(photo.name, 0n, photo.name_size)), nativeInit<Rectangle>({x: x + 198.0, y: y + 7.0, width: width - 198.0, height: 26.0}), 15n, EnteTheme.ClassTextHeading);
    let picture = nativeInit<Rectangle>({x: x, y: y + 48.0, width: width, height: bounds.height - 118.0});
    ViewerImage(session, 5300000n, image, Desktop.SliceText(nativeSlice(photo.name, 0n, photo.name_size)), picture);
    ViewerControls(session, image, nativeInit<Rectangle>({x: x, y: y + bounds.height - 62.0, width: width, height: 36.0}), picture, !Model.loading);
}

function Slideshow(session: Session, bounds: Rectangle): void {
    FillBox(session, 490n, bounds, EnteTheme.BgCanvas);
    if (Model.slide_blur) {
        ImageAt(session, 491n, TextUntilNul(nativeSlice(Model.slide_background)), "Blurred photo background", bounds, true);
    }
    let picture = bounds;
    if (Model.slide_controls) {
        picture.y = picture.y + (56.0);
        picture.height = picture.height - (166.0);
    }
    ImageAt(session, 492n, TextUntilNul(nativeSlice(Model.slide_path)), TextUntilNul(nativeSlice(Model.slide_name)), picture);
    let pointer = Input.PointerSample(session);
    if (pointer.released && Input.PointInBounds(pointer.x, pointer.y, picture)) {
        let fraction = (pointer.x - picture.x) / picture.width;
        if (fraction < 0.25) {
            Model.MoveSlide(-1n);
        } else if (fraction > 0.75) {
            Model.MoveSlide(1n);
        } else {
            Model.slide_controls = !Model.slide_controls;
        }
    }
    if (!Model.slide_controls) {
        return;
    }
    FillBox(session, 493n, nativeInit<Rectangle>({x: bounds.x, y: bounds.y, width: bounds.width, height: 52.0}), nativeInit<Color>({r: 10n, g: 10n, b: 10n, a: 224n}));
    let text: Vec<u8> = nativeInit<Vec<u8>>({});
    BuilderPrint(nativeRef(text), "% · % / %", (Model.slide_path[0n] === 0n ? "Opening photo…" : TextUntilNul(nativeSlice(Model.slide_caption))), Model.slide_offset + 1n, Model.slide_count);
    let label = BuilderFinish(text);
    Label(session, 494n, label, nativeInit<Rectangle>({x: bounds.x + 16.0, y: bounds.y + 14.0, width: bounds.width - 32.0, height: 26.0}), 16n, EnteTheme.ClassTextHeading);
    Model.Release(label);
    let panel_y = bounds.y + bounds.height - 106.0;
    FillBox(session, 495n, nativeInit<Rectangle>({x: bounds.x, y: panel_y, width: bounds.width, height: 106.0}), nativeInit<Color>({r: 10n, g: 10n, b: 10n, a: 224n}));
    let step = (bounds.width - 48.0) / 4.0;
    let x = bounds.x + 12.0;
    let y = panel_y + 10.0;
    let ready = Model.SlideReady() && Model.slide_id[0n] !== 0n;
    if (Action(session, 496n, "Stop slideshow", nativeInit<Rectangle>({x: x, y: y, width: step, height: 36.0}), true, EnteTheme.ClassDangerBtn)) {
        Model.StopSlides();
        return;
    }
    if (Action(session, 497n, "Previous photo", nativeInit<Rectangle>({x: x + step + 8.0, y: y, width: step, height: 36.0}), ready)) {
        Model.MoveSlide(-1n);
    }
    if (Action(session, 498n, (Model.slide_paused ? "Resume slideshow" : "Pause slideshow"), nativeInit<Rectangle>({x: x + 2.0 * (step + 8.0), y: y, width: step, height: 36.0}), true, EnteTheme.ClassPrimaryBtn)) {
        Model.PauseSlides();
    }
    if (Action(session, 499n, "Next photo", nativeInit<Rectangle>({x: x + 3.0 * (step + 8.0), y: y, width: step, height: 36.0}), ready)) {
        Model.MoveSlide(1n);
    }
    let timing: [string, string, string, string, string, string, string] = ["5 seconds", "10 seconds", "15 seconds", "30 seconds", "1 minute", "5 minutes", "10 minutes"];
    y += 48.0;
    if (Action(session, 500n, timing[Model.slide_interval], nativeInit<Rectangle>({x: x, y: y, width: step, height: 36.0}))) {
        Model.SlideInterval();
    }
    if (Action(session, 501n, (Model.slide_shuffle ? "Shuffle" : "In order"), nativeInit<Rectangle>({x: x + step + 8.0, y: y, width: step, height: 36.0}), Model.SlideReady())) {
        Model.SlideOrder();
    }
    if (Action(session, 502n, (Model.slide_blur ? "Blurred background" : "Black background"), nativeInit<Rectangle>({x: x + 2.0 * (step + 8.0), y: y, width: step, height: 36.0}), Model.SlideReady())) {
        Model.SlideBackground();
    }
    if (Action(session, 503n, "Hide controls", nativeInit<Rectangle>({x: x + 3.0 * (step + 8.0), y: y, width: step, height: 36.0}))) {
        Model.slide_controls = false;
    }
}

function PlaybackViewer(session: Session, body: Rectangle): void {
    let x = body.x;
    let y = body.y;
    let width = body.width;
    let state = Playback.State();
    let ready = Model.playback_started && state >= 2n;
    if (Action(session, 351n, "Back", nativeInit<Rectangle>({x: x, y: y, width: 88.0, height: 36.0}), true, EnteTheme.ClassSubtleBtn, Icons.ArrowLeft())) {
        Model.StopPlayback();
        return;
    }
    if (Action(session, 352n, (Model.playback_expanded ? "Fit in Photos" : "Expand"), nativeInit<Rectangle>({x: x + width - 140.0, y: y, width: 140.0, height: 36.0}))) {
        Model.playback_expanded = !Model.playback_expanded;
    }
    let image = Playback.Frame();
    if (image !== "") {
        ImageAt(session, 3500n, image, "Playing video", nativeInit<Rectangle>({x: x, y: y + 48.0, width: width, height: body.height - 238.0}));
    } else {
        Label(session, 353n, (Model.playback_started ? "Opening video…" : "Checking video access…"), nativeInit<Rectangle>({x: x + 12.0, y: y + 64.0, width: width - 24.0, height: 36.0}), 16n, EnteTheme.ClassTextMuted);
    }
    let position = Playback.Position();
    let duration = Playback.Duration();
    let value = PlaybackTime(position);
    let total_time = PlaybackTime(duration);
    let text: Vec<u8> = nativeInit<Vec<u8>>({});
    BuilderPrint(nativeRef(text), "% / %", value, total_time);
    let time_text = BuilderFinish(text);
    let slider: Slider.Props = nativeInit<Slider.Props>({});
    slider.key = 354n;
    slider.id = 354n;
    slider.semantic_label = "Position";
    slider.bounds = nativeInit<Rectangle>({x: x, y: y + body.height - 180.0, width: width, height: 48.0});
    slider.value = float32(position) / 1000.0;
    slider.min = 0.0;
    slider.max = float32(duration) / 1000.0;
    slider.disabled = !ready || duration <= 0n;
    let result = <SliderView session={session} props={slider}/>;
    if (result.changed) {
        Model.PlaybackSeek(s64(result.value * 1000.0));
    }
    Label(session, 361n, "Position", nativeInit<Rectangle>({x: x + 4.0, y: slider.bounds.y, width: width - 180.0, height: 22.0}), 13n, EnteTheme.ClassTextMuted);
    Label(session, 362n, time_text, nativeInit<Rectangle>({x: x + width - 174.0, y: slider.bounds.y, width: 174.0, height: 22.0}), 13n, EnteTheme.ClassTextMuted);
    Desktop.Record(354n, "Position", slider.bounds, !slider.disabled);
    Model.Release(value);
    Model.Release(total_time);
    Model.Release(time_text);
    let step = (width - 24.0) / 4.0;
    let by = y + body.height - 120.0;
    if (Action(session, 355n, (state === 3n ? "Resume" : ((state === 4n ? "Replay" : "Pause"))), nativeInit<Rectangle>({x: x, y: by, width: step, height: 36.0}), ready, EnteTheme.ClassPrimaryBtn)) {
        Playback.Pause();
    }
    if (Action(session, 356n, "Back 5s", nativeInit<Rectangle>({x: x + step + 8.0, y: by, width: step, height: 36.0}), ready)) {
        Model.PlaybackSeek(position - 5000n);
    }
    if (Action(session, 357n, "Forward 5s", nativeInit<Rectangle>({x: x + 2.0 * (step + 8.0), y: by, width: step, height: 36.0}), ready)) {
        Model.PlaybackSeek(position + 5000n);
    }
    let speed_label = (Model.playback_speed === 25n ? "Speed 0.25x" : ((Model.playback_speed === 50n ? "Speed 0.5x" : ((Model.playback_speed === 100n ? "Speed 1x" : ((Model.playback_speed === 150n ? "Speed 1.5x" : "Speed 2x")))))));
    if (Action(session, 358n, speed_label, nativeInit<Rectangle>({x: x + 3.0 * (step + 8.0), y: by, width: step, height: 36.0}), ready)) {
        Model.PlaybackSpeed();
    }
    if (Action(session, 359n, (Model.playback_volume === 0n ? "Unmute" : "Mute"), nativeInit<Rectangle>({x: x, y: by + 48.0, width: step, height: 36.0}), ready)) {
        Model.playback_volume = (Model.playback_volume === 0n ? 100n : 0n);
        Playback.Volume(Model.playback_volume);
    }
    let volume: Slider.Props = nativeInit<Slider.Props>({});
    volume.key = 360n;
    volume.id = 360n;
    volume.semantic_label = "Volume";
    volume.bounds = nativeInit<Rectangle>({x: x + step + 8.0, y: by + 44.0, width: width - step - 8.0, height: 48.0});
    volume.value = float32(Model.playback_volume);
    volume.max = 100.0;
    volume.disabled = !ready;
    let changed = <SliderView session={session} props={volume}/>;
    if (changed.changed) {
        Model.playback_volume = s32(changed.value) / 10n * 10n;
        Playback.Volume(Model.playback_volume);
    }
    Label(session, 363n, "Volume", nativeInit<Rectangle>({x: volume.bounds.x + 4.0, y: volume.bounds.y, width: volume.bounds.width - 8.0, height: 22.0}), 13n, EnteTheme.ClassTextMuted);
    Desktop.Record(360n, "Volume", volume.bounds, ready);
}

function GuestView(session: Session, viewport: Rectangle, key: s32, modifiers: s32, typed: string): void {
    FillBox(session, 9500n, viewport, EnteTheme.BgCanvas);
    FillBox(session, 9501n, nativeInit<Rectangle>({x: viewport.x, y: viewport.y, width: viewport.width, height: 56.0}), EnteTheme.BgHeader);
    FillBox(session, 9502n, nativeInit<Rectangle>({x: viewport.x, y: viewport.y + 55.0, width: viewport.width, height: 1.0}), EnteTheme.BorderHairline);
    let x = viewport.x + 20.0;
    let y = viewport.y + 12.0;
    let width = viewport.width - 40.0;
    Label(session, 600n, "Guest view", nativeInit<Rectangle>({x: x, y: y + 4.0, width: width - 180.0, height: 28.0}), 20n, EnteTheme.ClassTextHeading);
    if (Action(session, 601n, "Leave Guest view", nativeInit<Rectangle>({x: x + width - 160.0, y: y, width: 160.0, height: 34.0}), true, EnteTheme.ClassSubtleBtn, Icons.Lock())) {
        Model.BeginGuestExit();
    }
    let body = nativeInit<Rectangle>({x: x, y: viewport.y + 72.0, width: width, height: viewport.height - 118.0});
    if (Model.editor === "guest_exit") {
        if (key === Input.KeyEscape) {
            Model.CancelGuestExit();
            return;
        }
        let card_w: float32 = 440.0;
        if (width < card_w) {
            card_w = width;
        }
        let cx = viewport.x + (viewport.width - card_w) / 2.0;
        let cy = body.y + 40.0;
        FillBox(session, 9503n, nativeInit<Rectangle>({x: cx, y: cy, width: card_w, height: 220.0}), EnteTheme.BgPanel, 14.0, EnteTheme.BorderSubtle);
        Label(session, 602n, "Authenticate to return to your library", nativeInit<Rectangle>({x: cx + 22.0, y: cy + 22.0, width: card_w - 44.0, height: 28.0}), 17n, EnteTheme.ClassTextHeading);
        let committed = Field(session, nativeInit<Rectangle>({x: cx + 22.0, y: cy + 66.0, width: card_w - 44.0, height: 44.0}), false, key, modifiers, typed);
        Label(session, 603n, "The rest of your photos stays locked until you authenticate.", nativeInit<Rectangle>({x: cx + 22.0, y: cy + 120.0, width: card_w - 44.0, height: 22.0}), 12n, EnteTheme.ClassTextMuted);
        if (Action(session, 604n, "Authenticate", nativeInit<Rectangle>({x: cx + card_w - 160.0, y: cy + 162.0, width: 138.0, height: 36.0}), !Model.loading, EnteTheme.ClassPrimaryBtn) || (committed && !Model.loading)) {
            Model.SaveEditor();
        }
        if (Action(session, 605n, "Cancel", nativeInit<Rectangle>({x: cx + card_w - 270.0, y: cy + 162.0, width: 100.0, height: 36.0}), !Model.loading)) {
            Model.CancelGuestExit();
        }
    } else if (Model.editor === "playback") {
        if (key === Input.KeyEscape) {
            Model.StopPlayback();
            return;
        }
        if (key === 32n && Model.playback_started) {
            Playback.Pause();
        }
        if (key === Input.KeyLeft) {
            Model.PlaybackSeek(Playback.Position() - 5000n);
        }
        if (key === Input.KeyRight) {
            Model.PlaybackSeek(Playback.Position() + 5000n);
        }
        PlaybackViewer(session, body);
    } else if (Model.selected >= 0n && Model.selected < Model.count) {
        if (key === Input.KeyEscape) {
            Model.selected = -1n;
            Viewer.Reset();
            return;
        }
        if (key === Input.KeyLeft) {
            Model.Choose(Model.selected - 1n);
        }
        if (key === Input.KeyRight) {
            Model.Choose(Model.selected + 1n);
        }
        if (Action(session, 50n, "Back", nativeInit<Rectangle>({x: x, y: body.y, width: 88.0, height: 36.0}), true, EnteTheme.ClassSubtleBtn, Icons.ArrowLeft())) {
            Model.selected = -1n;
            Viewer.Reset();
            return;
        }
        if (Action(session, 51n, "Previous", nativeInit<Rectangle>({x: x + 96.0, y: body.y, width: 104.0, height: 36.0}), !Model.loading && Model.selected > 0n)) {
            Model.Choose(Model.selected - 1n);
        }
        if (Action(session, 52n, "Next", nativeInit<Rectangle>({x: x + 208.0, y: body.y, width: 86.0, height: 36.0}), !Model.loading && Model.selected + 1n < Model.count)) {
            Model.Choose(Model.selected + 1n);
        }
        let photo = nativeRef(Model.photos[Model.selected]);
        let ready = !Model.loading && TextUntilNul(nativeSlice(Model.detail_id)) === Desktop.SliceText(nativeSlice(photo.id, 0n, photo.id_size));
        let image = (photo.display[0n] !== 0n && Desktop.SliceText(nativeSlice(photo.kind, 0n, photo.kind_size)) === "photo" ? Desktop.SliceText(nativeSlice(photo.display, 0n, photo.display_size)) : Desktop.SliceText(nativeSlice(photo.thumbnail, 0n, photo.thumbnail_size)));
        let picture = nativeInit<Rectangle>({x: x, y: body.y + 48.0, width: width, height: body.height - 104.0});
        if (Desktop.SliceText(nativeSlice(photo.kind, 0n, photo.kind_size)) === "photo") {
            ViewerImage(session, 3000n, image, Desktop.SliceText(nativeSlice(photo.name, 0n, photo.name_size)), picture);
            ViewerControls(session, image, nativeInit<Rectangle>({x: x, y: body.y + body.height - 44.0, width: width, height: 36.0}), picture, ready);
        } else {
            ImageAt(session, 3000n, image, Desktop.SliceText(nativeSlice(photo.name, 0n, photo.name_size)), picture);
        }
        if (Desktop.SliceText(nativeSlice(photo.kind, 0n, photo.kind_size)) === "video" || photo.live) {
            if (Action(session, 350n, (photo.live ? "Play Live Photo" : "Play video"), nativeInit<Rectangle>({x: x + width - 156.0, y: body.y, width: 156.0, height: 36.0}), ready, EnteTheme.ClassPrimaryBtn, Icons.Play())) {
                Model.BeginPlayback();
            }
        }
        Label(session, 606n, Desktop.SliceText(nativeSlice(photo.name, 0n, photo.name_size)), nativeInit<Rectangle>({x: x, y: body.y + body.height - 76.0, width: width, height: 22.0}), 14n, EnteTheme.ClassTextMuted);
    } else {
        if (Action(session, 607n, "Previous page", nativeInit<Rectangle>({x: x, y: body.y, width: 134.0, height: 34.0}), !Model.loading && Model.offset > 0n)) {
            Model.GuestPage(-1n);
        }
        if (Action(session, 608n, "Next page", nativeInit<Rectangle>({x: x + 142.0, y: body.y, width: 120.0, height: 34.0}), !Model.loading && Model.offset + 60n < Model.matches)) {
            Model.GuestPage(1n);
        }
        let info: Vec<u8> = nativeInit<Vec<u8>>({});
        BuilderPrint(nativeRef(info), "% photos & videos in this view", Model.matches);
        let text = BuilderFinish(info);
        Label(session, 609n, text, nativeInit<Rectangle>({x: x + 276.0, y: body.y + 8.0, width: width - 276.0, height: 22.0}), 13n, EnteTheme.ClassTextMuted);
        Model.Release(text);
        body.y = body.y + (46.0);
        body.height = body.height - (46.0);
        let cols = s32(width / 200.0);
        if (cols < 2n) {
            cols = 2n;
        }
        if (cols > 6n) {
            cols = 6n;
        }
        let gap: float32 = 4.0;
        let cell = (width - float32(cols - 1n) * gap) / float32(cols);
        let rows = (Model.count + cols - 1n) / cols;
        let props: Scroll.Props = nativeInit<Scroll.Props>({});
        props.key = 610n;
        props.bounds = body;
        props.content_height = s32(float32(rows) * (cell + gap));
        props.scroll_offset = Model.scroll;
        <ScrollView session={session} props={props} children={(scrolling: Scroll.ScrollResult): void => {
            Model.scroll = scrolling.scroll_offset;
            for (let i = s32(0n); i <= Model.count - 1n; i += s32(1n)) {
                let bx = x + float32(i % cols) * (cell + gap);
                let by = body.y + float32(i / cols) * (cell + gap) - float32(Model.scroll);
                if (by + cell < body.y || by > body.y + body.height) {
                    continue;
                }
                let photo = nativeRef(Model.photos[i]);
                ImageAt(session, u64(3000n + i), Desktop.SliceText(nativeSlice(photo.thumbnail, 0n, photo.thumbnail_size)), Desktop.SliceText(nativeSlice(photo.name, 0n, photo.name_size)), nativeInit<Rectangle>({x: bx, y: by, width: cell, height: cell}), true, 3.0);
                if (PhotoHit(session, 100n + i, "Open photo", nativeInit<Rectangle>({x: bx, y: by, width: cell, height: cell}))) {
                    Model.Choose(i);
                }
            }
        }}/>;
    }
    Label(session, 611n, TextUntilNul(nativeSlice(Model.message)), nativeInit<Rectangle>({x: x, y: viewport.y + viewport.height - 34.0, width: width, height: 22.0}), 12n, EnteTheme.ClassTextDim);
}

// Local sync & Settings screen styled as crisp Ente setting cards.
function SyncSettingsView(session: Session, body: Rectangle): void {
    let x = body.x;
    let y = body.y;
    let w = body.width;
    let max_w: float32 = 760.0;
    if (w > max_w) {
        w = max_w;
    }
    // Card 1: Local private sync
    FillBox(session, 9600n, nativeInit<Rectangle>({x: x, y: y, width: w, height: 128.0}), EnteTheme.BgPanel, 12.0, EnteTheme.BorderHairline);
    Label(session, 70n, "Local private sync", nativeInit<Rectangle>({x: x + 20.0, y: y + 18.0, width: w - 40.0, height: 26.0}), 18n, EnteTheme.ClassTextHeading);
    Label(session, 71n, "Your originals and albums stay on your desktop and ThinkPad Mesh node only.", nativeInit<Rectangle>({x: x + 20.0, y: y + 48.0, width: w - 40.0, height: 22.0}), 13n, EnteTheme.ClassTextMuted);
    Label(session, 72n, "Folder imports keep source files untouched, merge duplicates, and sync offline edits automatically.", nativeInit<Rectangle>({x: x + 20.0, y: y + 72.0, width: w - 40.0, height: 22.0}), 12n, EnteTheme.ClassTextDim);
    Label(session, 73n, TextUntilNul(nativeSlice(Model.summary)), nativeInit<Rectangle>({x: x + 20.0, y: y + 96.0, width: w - 40.0, height: 20.0}), 12n, EnteTheme.ClassTextAccent);
    y += 144.0;
    // Card 2: Folder backup
    FillBox(session, 9601n, nativeInit<Rectangle>({x: x, y: y, width: w, height: 122.0}), EnteTheme.BgPanel, 12.0, EnteTheme.BorderHairline);
    Label(session, 209n, "Folder backup", nativeInit<Rectangle>({x: x + 20.0, y: y + 16.0, width: w - 40.0, height: 24.0}), 16n, EnteTheme.ClassTextHeading);
    Label(session, 210n, TextUntilNul(nativeSlice(Model.export_status)), nativeInit<Rectangle>({x: x + 20.0, y: y + 44.0, width: w - 40.0, height: 22.0}), 13n, EnteTheme.ClassTextMuted);
    if (Action(session, 211n, "Export library", nativeInit<Rectangle>({x: x + 20.0, y: y + 74.0, width: 142.0, height: 34.0}), !Model.loading, EnteTheme.ClassSubtleBtn, Icons.Download())) {
        Model.BeginEdit("export_start", "Export library", "", "Separate folder; exports albums and metadata, excluding Hidden and Trash");
    }
    if (Action(session, 212n, "Continuous export", nativeInit<Rectangle>({x: x + 172.0, y: y + 74.0, width: 168.0, height: 34.0}), !Model.loading, EnteTheme.ClassPrimaryBtn)) {
        Model.BeginEdit("export_continuous", "Enable continuous export", "", "Separate folder; album changes are mirrored in the background");
    }
    if (Model.export_continuous) {
        if (Action(session, 213n, "Stop export", nativeInit<Rectangle>({x: x + 350.0, y: y + 74.0, width: 118.0, height: 34.0}), !Model.loading, EnteTheme.ClassDangerBtn)) {
            Model.Apply("export_stop");
        }
    }
    y += 138.0;
    // Card 3: Backup key recovery
    FillBox(session, 9602n, nativeInit<Rectangle>({x: x, y: y, width: w, height: 134.0}), EnteTheme.BgPanel, 12.0, EnteTheme.BorderHairline);
    Label(session, 652n, "Backup key recovery", nativeInit<Rectangle>({x: x + 20.0, y: y + 16.0, width: w - 40.0, height: 24.0}), 16n, EnteTheme.ClassTextHeading);
    if (Action(session, 653n, "Save recovery file", nativeInit<Rectangle>({x: x + 20.0, y: y + 48.0, width: 166.0, height: 34.0}), !Model.loading)) {
        Model.BeginEdit("recovery_save_path", "Save recovery file", "", "Full path to a new file outside the library; unlock Hidden first if configured");
    }
    if (Action(session, 654n, "Restore backup keys", nativeInit<Rectangle>({x: x + 196.0, y: y + 48.0, width: 174.0, height: 34.0}), !Model.loading)) {
        Model.BeginEdit("recovery_restore_path", "Restore backup keys", "", "Full path to your recovery file; restore into a new empty library with backup stopped");
    }
    if (Action(session, 662n, "Recover app password", nativeInit<Rectangle>({x: x + 20.0, y: y + 90.0, width: 184.0, height: 32.0}), !Model.loading, EnteTheme.ClassFilterChip)) {
        Model.BeginRecoveryReset(1n);
    }
    if (Action(session, 663n, "Recover Hidden password", nativeInit<Rectangle>({x: x + 214.0, y: y + 90.0, width: 206.0, height: 32.0}), !Model.loading, EnteTheme.ClassFilterChip)) {
        Model.BeginRecoveryReset(2n);
    }
    y += 150.0;
    // Card 4: Gallery & storage cleanup
    FillBox(session, 9603n, nativeInit<Rectangle>({x: x, y: y, width: w, height: 102.0}), EnteTheme.BgPanel, 12.0, EnteTheme.BorderHairline);
    Label(session, 650n, "Gallery and storage", nativeInit<Rectangle>({x: x + 20.0, y: y + 16.0, width: w - 40.0, height: 24.0}), 16n, EnteTheme.ClassTextHeading);
    if (Action(session, 651n, (Model.swipe_selection_enabled ? "Swipe to select: on" : "Swipe to select: off"), nativeInit<Rectangle>({x: x + 20.0, y: y + 52.0, width: 196.0, height: 34.0}), !Model.loading)) {
        Model.Apply("swipe_selection", (Model.swipe_selection_enabled ? "off" : "on"));
    }
    if (Action(session, 664n, "Large files", nativeInit<Rectangle>({x: x + 226.0, y: y + 52.0, width: 134.0, height: 34.0}), !Model.loading)) {
        Model.LargeFiles();
    }
    if (Action(session, 679n, "Similar groups", nativeInit<Rectangle>({x: x + 370.0, y: y + 52.0, width: 150.0, height: 34.0}), !Model.loading)) {
        Model.SimilarGroups();
    }
}

function ComposeScreen(session: Session, viewport: Rectangle): s32 {
    HostWindow.WindowInterceptClose(true);
    if (HostWindow.WindowTakeCloseRequest()) {
        Desktop.close_requested = true;
        if (Model.editor !== "") {
            Model.Set(nativeSlice(Model.message), "Finish or cancel the current edit before closing Photos.");
        }
    }
    Model.Tick(HostWindow.WindowFocused());
    Desktop.PrepareTheme();
    if (Desktop.close_requested && Model.editor === "" && !Model.loading && !Model.queued_request) {
        Model.StopPlayback();
        HostWindow.WindowQuit();
        return 0n;
    }
    if ((Desktop.swipe.pending || Desktop.swipe.active) && (!Model.swipe_selection_enabled || (!Model.selecting && Desktop.swipe_selecting) || Model.busy || Model.guest_active || Model.app_locked || Model.editor !== "" || Model.selected >= 0n || Model.CatalogView() || Model.gallery_epoch !== Desktop.swipe_epoch || !HostWindow.WindowFocused() || (Model.view === "hidden" && !Model.vault_unlocked))) {
        Input.TreePointerCancel(session);
        Desktop.CancelSwipe();
    }
    if (!Model.selecting || Model.gallery_epoch !== Desktop.swipe_epoch) {
        Desktop.swipe_body_inset = 0.0;
    }
    if (Desktop.RetainView(session)) {
        return 0n;
    }
    Desktop.Prepare();
    FillBox(session, 1n, viewport, EnteTheme.BgCanvas);
    let key = Input.KeyboardTake(session);
    let modifiers = Input.KeyboardModifiers(session);
    let typed_bytes = Desktop.Zero256u8();
    let typed = TypedTextTake(session, nativeSlice(typed_bytes));
    if (Model.guest_active) {
        GuestView(session, viewport, key, modifiers, typed);
        return 0n;
    }
    // Centered full-window Recovery Reset / App Lock / App Lock Settings screens
    if (Model.RecoveryResetEditor()) {
        let card_w: float32 = 480.0;
        if (viewport.width - 48.0 < card_w) {
            card_w = viewport.width - 48.0;
        }
        let cx = viewport.x + (viewport.width - card_w) / 2.0;
        let cy = viewport.y + (viewport.height - 280.0) / 2.0;
        FillBox(session, 9510n, nativeInit<Rectangle>({x: cx, y: cy, width: card_w, height: 280.0}), EnteTheme.BgPanel, 14.0, EnteTheme.BorderSubtle);
        Label(session, 655n, Model.editor_title, nativeInit<Rectangle>({x: cx + 24.0, y: cy + 24.0, width: card_w - 48.0, height: 32.0}), 22n, EnteTheme.ClassTextHeading);
        LabelWrapped(session, 656n, Model.editor_hint, nativeInit<Rectangle>({x: cx + 24.0, y: cy + 62.0, width: card_w - 48.0, height: 44.0}), 13n, EnteTheme.ClassTextMuted);
        let committed = Field(session, nativeInit<Rectangle>({x: cx + 24.0, y: cy + 114.0, width: card_w - 48.0, height: 44.0}), false, key, modifiers, typed);
        if (Action(session, 657n, (Model.editor === "recovery_reset_confirm" ? "Recover password" : "Continue"), nativeInit<Rectangle>({x: cx + 24.0, y: cy + 176.0, width: 174.0, height: 38.0}), Model.AppLockReady(), EnteTheme.ClassPrimaryBtn) || (committed && Model.AppLockReady())) {
            Model.SaveEditor();
        }
        if (Action(session, 658n, "Cancel", nativeInit<Rectangle>({x: cx + 208.0, y: cy + 176.0, width: 118.0, height: 38.0}), Model.AppLockReady()) || key === Input.KeyEscape) {
            Model.CancelRecoveryReset();
        }
        Label(session, 659n, TextUntilNul(nativeSlice(Model.message)), nativeInit<Rectangle>({x: cx + 24.0, y: cy + 228.0, width: card_w - 48.0, height: 34.0}), 13n, EnteTheme.ClassTextAccent);
        return 0n;
    }
    if (Model.app_locked) {
        let card_w: float32 = 460.0;
        if (viewport.width - 48.0 < card_w) {
            card_w = viewport.width - 48.0;
        }
        let cx = viewport.x + (viewport.width - card_w) / 2.0;
        let cy = viewport.y + (viewport.height - 340.0) / 2.0;
        FillBox(session, 9511n, nativeInit<Rectangle>({x: cx, y: cy, width: card_w, height: 340.0}), EnteTheme.BgPanel, 14.0, EnteTheme.BorderSubtle);
        FillBox(session, 9512n, nativeInit<Rectangle>({x: cx + card_w / 2.0 - 24.0, y: cy + 22.0, width: 48.0, height: 48.0}), EnteTheme.AccentSoft, 24.0);
        IconAt(session, 9513n, Icons.Lock(), nativeInit<Rectangle>({x: cx + card_w / 2.0 - 12.0, y: cy + 34.0, width: 24.0, height: 24.0}), EnteTheme.Accent);
        Label(session, 620n, "Photos is locked", nativeInit<Rectangle>({x: cx + 24.0, y: cy + 82.0, width: card_w - 48.0, height: 32.0}), 22n, EnteTheme.ClassTextHeading);
        Label(session, 621n, Model.AppLockHint(), nativeInit<Rectangle>({x: cx + 24.0, y: cy + 116.0, width: card_w - 48.0, height: 24.0}), 13n, EnteTheme.ClassTextMuted);
        let committed = Field(session, nativeInit<Rectangle>({x: cx + 24.0, y: cy + 150.0, width: card_w - 48.0, height: 44.0}), false, key, modifiers, typed);
        if (Action(session, 622n, "Unlock Photos", nativeInit<Rectangle>({x: cx + 24.0, y: cy + 208.0, width: card_w - 48.0, height: 40.0}), !Model.loading, EnteTheme.ClassPrimaryBtn) || (committed && !Model.loading)) {
            Model.SaveEditor();
        }
        Label(session, 623n, TextUntilNul(nativeSlice(Model.message)), nativeInit<Rectangle>({x: cx + 24.0, y: cy + 256.0, width: card_w - 48.0, height: 24.0}), 12n, EnteTheme.ClassTextAccent);
        let half = (card_w - 56.0) / 2.0;
        if (Action(session, 660n, "Recover app password", nativeInit<Rectangle>({x: cx + 24.0, y: cy + 288.0, width: half, height: 34.0}), !Model.loading, EnteTheme.ClassFilterChip)) {
            Model.BeginRecoveryReset(1n);
        }
        if (Action(session, 661n, "Recover Hidden password", nativeInit<Rectangle>({x: cx + 32.0 + half, y: cy + 288.0, width: half, height: 34.0}), !Model.loading, EnteTheme.ClassFilterChip)) {
            Model.BeginRecoveryReset(2n);
        }
        return 0n;
    }
    if (StartsWithFoldASCII(Model.editor, "app_lock_")) {
        let x = viewport.x + 28.0;
        let y = viewport.y + 24.0;
        let width = viewport.width - 56.0;
        if (width > 680.0) {
            x = viewport.x + (viewport.width - 680.0) / 2.0;
            width = 680.0;
        }
        Label(session, 624n, "App lock", nativeInit<Rectangle>({x: x, y: y, width: width - 120.0, height: 34.0}), 24n, EnteTheme.ClassTextHeading);
        if (Action(session, 625n, "Back", nativeInit<Rectangle>({x: x + width - 102.0, y: y, width: 102.0, height: 36.0}), true, EnteTheme.ClassSubtleBtn, Icons.ArrowLeft()) || key === Input.KeyEscape) {
            Model.CancelEditor();
            return 0n;
        }
        LabelWrapped(session, 626n, "Protect opening Photos with an app PIN, app password or your Hidden password. Hidden stays separately locked.", nativeInit<Rectangle>({x: x, y: y + 48.0, width: width, height: 44.0}), 14n, EnteTheme.ClassTextMuted);
        if (Model.editor !== "app_lock_settings") {
            let committed = Field(session, nativeInit<Rectangle>({x: x, y: y + 110.0, width: width, height: 44.0}), false, key, modifiers, typed);
            if (Action(session, 627n, Model.AppLockSubmit(), nativeInit<Rectangle>({x: x, y: y + 172.0, width: 180.0, height: 38.0}), Model.AppLockReady(), EnteTheme.ClassPrimaryBtn) || (committed && Model.AppLockReady())) {
                Model.SaveEditor();
            }
        } else if (!Model.app_lock_enabled && !Model.vault_configured) {
            Label(session, 628n, "Create your local password in Hidden first.", nativeInit<Rectangle>({x: x, y: y + 110.0, width: width, height: 28.0}), 16n);
            if (Action(session, 629n, "Open Hidden", nativeInit<Rectangle>({x: x, y: y + 154.0, width: 160.0, height: 38.0}), true, EnteTheme.ClassPrimaryBtn)) {
                Model.CancelEditor();
                Model.Navigate("hidden");
            }
        } else if (Model.app_lock_enabled) {
            Label(session, 628n, (Model.app_lock_method === 1n ? "App lock uses your app PIN" : ((Model.app_lock_method === 2n ? "App lock uses your app password" : "App lock uses your Hidden password"))), nativeInit<Rectangle>({x: x, y: y + 110.0, width: width, height: 28.0}), 16n, EnteTheme.ClassTextAccent);
            if (Action(session, 630n, "Lock now", nativeInit<Rectangle>({x: x, y: y + 154.0, width: 140.0, height: 38.0}), Model.AppLockReady(), EnteTheme.ClassPrimaryBtn)) {
                Model.LockApp();
            }
            if (Action(session, 631n, "Turn off app lock", nativeInit<Rectangle>({x: x + 152.0, y: y + 154.0, width: 174.0, height: 38.0}), Model.AppLockReady(), EnteTheme.ClassDangerBtn)) {
                Model.BeginEdit("app_lock_disable", "Disable app lock", "", Model.AppLockHint());
            }
        } else {
            Label(session, 628n, "App lock is disabled", nativeInit<Rectangle>({x: x, y: y + 110.0, width: width, height: 28.0}), 16n, EnteTheme.ClassTextMuted);
            if (Action(session, 632n, "Turn on app lock", nativeInit<Rectangle>({x: x, y: y + 154.0, width: 176.0, height: 38.0}), !Model.loading, EnteTheme.ClassPrimaryBtn)) {
                Model.BeginEdit("app_lock_enable", "Enable app lock", "", "Your local Hidden password");
            }
        }
        if (Model.editor === "app_lock_settings") {
            if (Action(session, 635n, (Model.app_lock_enabled ? "Change app PIN" : "Set app PIN"), nativeInit<Rectangle>({x: x, y: y + 210.0, width: 168.0, height: 38.0}), Model.AppLockReady())) {
                Model.BeginEdit("app_lock_pin", "Set app PIN", "", "4 through 12 digits; separate from Hidden");
            }
            if (Action(session, 636n, (Model.app_lock_enabled ? "Change app password" : "Set app password"), nativeInit<Rectangle>({x: x + 180.0, y: y + 210.0, width: 200.0, height: 38.0}), Model.AppLockReady())) {
                Model.BeginEdit("app_lock_password", "Set app password", "", "At least 8 characters; separate from Hidden");
            }
            if (Model.app_lock_enabled) {
                Label(session, 637n, "Lock after leaving Photos", nativeInit<Rectangle>({x: x, y: y + 270.0, width: width, height: 26.0}), 16n, EnteTheme.ClassTextHeading);
                Label(session, 638n, Model.AppLockDelayLabel(), nativeInit<Rectangle>({x: x, y: y + 298.0, width: width, height: 22.0}), 13n, EnteTheme.ClassTextMuted);
                let choices: [string, string, string, string, string, string] = ["Immediately", "5 seconds", "15 seconds", "1 minute", "5 minutes", "30 minutes"];
                let seconds: [s32, s32, s32, s32, s32, s32] = [0n, 5n, 15n, 60n, 300n, 1800n];
                let step = (width - 16.0) / 3.0;
                for (let i = s32(0n); i <= 5n; i += s32(1n)) {
                    let bounds: Rectangle = nativeInit<Rectangle>({x: x + float32(i % 3n) * (step + 8.0), y: y + 332.0 + float32(i / 3n) * 46.0, width: step, height: 38.0});
                    let cls: s32 = (Model.app_lock_delay === seconds[i] ? EnteTheme.ClassFilterChipActive : EnteTheme.ClassSubtleBtn);
                    if (Action(session, 639n + s32(i), choices[i], bounds, Model.AppLockReady(), cls)) {
                        Model.AppLockDelay(seconds[i]);
                    }
                }
            }
        }
        Label(session, 633n, TextUntilNul(nativeSlice(Model.message)), nativeInit<Rectangle>({x: x, y: y + ((Model.editor === "app_lock_settings" && Model.app_lock_enabled ? 438.0 : 274.0)), width: width, height: 44.0}), 13n, EnteTheme.ClassTextAccent);
        return 0n;
    }
    if (Model.slide_active) {
        if (key === Input.KeyEscape) {
            Model.StopSlides();
            return 0n;
        }
        if (key === 32n) {
            Model.PauseSlides();
        }
        if (key === Input.KeyLeft) {
            Model.MoveSlide(-1n);
        }
        if (key === Input.KeyRight) {
            Model.MoveSlide(1n);
        }
        Slideshow(session, viewport);
        return 0n;
    }
    if (Model.editor === "playback") {
        if (key === Input.KeyEscape) {
            if (Model.playback_expanded) {
                Model.playback_expanded = false;
            } else {
                Model.StopPlayback();
            }
            key = 0n;
        }
        if (key === 32n && Model.playback_started) {
            Playback.Pause();
        }
        if (key === Input.KeyLeft) {
            Model.PlaybackSeek(Playback.Position() - 5000n);
        }
        if (key === Input.KeyRight) {
            Model.PlaybackSeek(Playback.Position() + 5000n);
        }
        PlaybackViewer(session, nativeInit<Rectangle>({x: viewport.x + 16.0, y: viewport.y + 16.0, width: viewport.width - 32.0, height: viewport.height - 32.0}));
        return 0n;
    }
    if ((Model.editor === "text" || Model.editor === "qr") && key === Input.KeyEscape) {
        Model.CancelEditor();
        key = 0n;
    }
    if (Model.editor === "collage" && key === Input.KeyEscape) {
        Model.CancelEditor();
        key = 0n;
    }
    if ((Model.editor === "image_crop" || Model.editor === "video_crop") && key === Input.KeyEscape) {
        Model.FinishCrop(false);
    }
    if (Model.editor === "") {
        Model.focused = false;
        if (key === Input.KeyEscape && !Desktop.album_menu_open) {
            if (Model.search_focused && Model.search[0n] !== 0n) {
                Model.search_focused = false;
                Desktop.search_blur = true;
            } else {
                if (Model.search_focused) {
                    Model.search_focused = false;
                    Desktop.search_blur = true;
                }
                Input.TreePointerCancel(session);
                Desktop.CancelSwipe();
                Desktop.swipe_reflow = false;
                Desktop.swipe_body_inset = 0.0;
                Desktop.bulk_more_open = false;
                if (Model.cover_picking) {
                    Model.CancelCoverPick();
                } else if (Viewer.expanded) {
                    Viewer.expanded = false;
                } else if (Model.selected >= 0n) {
                    Model.selected = -1n;
                    Viewer.Reset();
                } else if (Model.selecting) {
                    Model.ClearSelection();
                } else if (Model.album[0n] !== 0n) {
                    Model.Navigate((Model.view === "hidden" ? "hidden" : ((Model.AlbumPlace() ? "places" : "albums"))));
                } else if (Model.view === "people" && Model.person[0n] !== 0n) {
                    Model.PeopleBack();
                } else {
                    Model.ClearSelection();
                }
            }
            key = 0n;
        }
        if (!Model.search_focused && Model.selected >= 0n && !Model.loading) {
            if (key === Input.KeyLeft) {
                Model.Choose(Model.selected - 1n);
            }
            if (key === Input.KeyRight) {
                Model.Choose(Model.selected + 1n);
            }
            if (key === 73n) {
                Desktop.viewer_info_open = !Desktop.viewer_info_open;
            }
        }
    }
    // Full-window Immersive Photo Lightbox (when viewing a photo without a modal/editor open)
    if (Model.editor === "" && Model.selected >= 0n && Model.selected < Model.count) {
        if (Viewer.expanded) {
            ExpandedPhoto(session, viewport);
        } else {
            PhotoLightbox(session, viewport);
        }
        return 0n;
    }
    // Main Ente Desktop Shell: 56px Top Bar + Collapsible Left Sidebar + Fluid Main Area
    let header_h: float32 = 56.0;
    if (Desktop.GallerySelecting()) {
        SelectionHeader(session, nativeInit<Rectangle>({x: viewport.x, y: viewport.y, width: viewport.width, height: header_h}));
    } else {
        TopHeader(session, nativeInit<Rectangle>({x: viewport.x, y: viewport.y, width: viewport.width, height: header_h}), key, modifiers, typed);
    }
    let show_sidebar = !Desktop.sidebar_collapsed;
    let sidebar_w: float32 = 0.0;
    if (show_sidebar) {
        sidebar_w = (viewport.width < 880.0 ? 176.0 : 222.0);
        Sidebar(session, nativeInit<Rectangle>({x: viewport.x, y: viewport.y + header_h, width: sidebar_w, height: viewport.height - header_h}));
    }
    let pad_x: float32 = (viewport.width < 760.0 ? 14.0 : 24.0);
    let x = viewport.x + sidebar_w + pad_x;
    let width = viewport.width - sidebar_w - pad_x * 2.0;
    if (width < 200.0) {
        width = 200.0;
    }
    let body = nativeInit<Rectangle>({x: x, y: viewport.y + header_h + 14.0, width: width, height: viewport.height - header_h - 46.0});
    // Check if an inline modal prompt is active (rendered on top after workspace or standalone)
    let is_modal = Model.editor !== "" && Model.editor !== "collage" && Model.editor !== "qr" && Model.editor !== "text" && Model.editor !== "image_crop" && Model.editor !== "video_crop" && Model.editor !== "video" && Model.editor !== "image" && Model.editor !== "search_help" && Model.editor !== "similar_cleanup" && Model.editor !== "album_delete_confirm";
    if (Model.editor === "collage") {
        CollageEditor(session, body);
    } else if (Model.editor === "qr") {
        if (Model.selected < 0n || Model.selected >= Model.count) {
            Model.CancelEditor();
            return 0n;
        }
        let photo = nativeRef(Model.photos[Model.selected]);
        Label(session, 510n, "QR codes", nativeInit<Rectangle>({x: x, y: body.y, width: width, height: 30.0}), 22n, EnteTheme.ClassTextHeading);
        let ready = QRDetection.active && (!Model.loading || Model.qr_check_pending);
        let step = (width - 24.0) / 3.0;
        if (Action(session, 511n, "Previous code", nativeInit<Rectangle>({x: x, y: body.y + 40.0, width: step, height: 34.0}), ready && QRDetection.count > 1n)) {
            QRDetection.Move(-1n);
        }
        if (Action(session, 512n, "Copy contents", nativeInit<Rectangle>({x: x + step + 12.0, y: body.y + 40.0, width: step, height: 34.0}), ready && QRDetection.count > 0n, EnteTheme.ClassPrimaryBtn)) {
            Model.Set(nativeSlice(Model.message), (QRDetection.Copy() ? "QR contents copied" : "Clipboard unavailable; try again"));
        }
        if (Action(session, 513n, "Next code", nativeInit<Rectangle>({x: x + 2.0 * (step + 12.0), y: body.y + 40.0, width: step, height: 34.0}), ready && QRDetection.count > 1n)) {
            QRDetection.Move(1n);
        }
        if (Action(session, 514n, "Back", nativeInit<Rectangle>({x: x, y: body.y + 82.0, width: 96.0, height: 34.0}), true, EnteTheme.ClassSubtleBtn, Icons.ArrowLeft())) {
            Model.CancelEditor();
            return 0n;
        }
        let caption: Vec<u8> = nativeInit<Vec<u8>>({});
        BuilderPrint(nativeRef(caption), "Code % of % · select a box · scanning stays on this device", QRDetection.chosen + 1n, QRDetection.count);
        let value = BuilderFinish(caption);
        Label(session, 515n, value, nativeInit<Rectangle>({x: x + 108.0, y: body.y + 88.0, width: width - 108.0, height: 24.0}), 13n, EnteTheme.ClassTextMuted);
        Model.Release(value);
        let image = (photo.display[0n] !== 0n ? Desktop.SliceText(nativeSlice(photo.display, 0n, photo.display_size)) : Desktop.SliceText(nativeSlice(photo.thumbnail, 0n, photo.thumbnail_size)));
        let canvas = nativeInit<Rectangle>({x: x, y: body.y + 130.0, width: width, height: body.height - 300.0});
        const shown = QRDetection.PreviewBounds(canvas);
        if (shown.width > 0.0 && shown.height > 0.0) {
            <ImageView session={session} props={{key: 5500000n, asset_path: image,
                alt_text: "Select a detected QR code in photo", bounds: shown, fit: Image.ImageFit.ImageFitContain}}/>;
            QRDetection.UpdatePointer(session, shown, ready);
            for (let region = s32(0); region < QRDetection.count; region += s32(1)) {
                <BoxView session={session} props={{key: u64(5500100n + region), bounds: QRDetection.HitBounds(region, shown),
                    border: {r: 70n, g: 150n, b: 240n, a: 220n},
                    fill: QRDetection.chosen === region ? {r: 70n, g: 150n, b: 240n, a: 90n} : {r: 0n, g: 0n, b: 0n, a: 0n}}}/>;
            }
        }
        Desktop.Record(516n, "Detected QR area", canvas, ready);
        LabelWrapped(session, 517n, QRDetection.Selected(), nativeInit<Rectangle>({x: x, y: body.y + body.height - 156.0, width: width, height: 140.0}), 14n);
    } else if (Model.editor === "text") {
        if (Model.selected < 0n || Model.selected >= Model.count) {
            Model.CancelEditor();
            return 0n;
        }
        let photo = nativeRef(Model.photos[Model.selected]);
        Label(session, 435n, "Detect text", nativeInit<Rectangle>({x: x, y: body.y, width: width, height: 30.0}), 22n, EnteTheme.ClassTextHeading);
        let available = !Model.loading || Model.text_check_pending;
        let ready = available && TextDetection.active;
        let step = (width - 24.0) / 3.0;
        if (Action(session, 437n, "Select all", nativeInit<Rectangle>({x: x, y: body.y + 40.0, width: step, height: 34.0}), ready && TextDetection.count > 0n)) {
            TextDetection.All();
        }
        if (Action(session, 438n, "Copy selection", nativeInit<Rectangle>({x: x + step + 12.0, y: body.y + 40.0, width: step, height: 34.0}), ready && TextDetection.selected[0n] !== 0n, EnteTheme.ClassPrimaryBtn)) {
            Model.Set(nativeSlice(Model.message), (TextDetection.Copy() ? "Selected text copied" : "Clipboard unavailable; try again"));
        }
        if (Action(session, 439n, "Back", nativeInit<Rectangle>({x: x + 2.0 * (step + 12.0), y: body.y + 40.0, width: step, height: 34.0}), available, EnteTheme.ClassSubtleBtn, Icons.ArrowLeft())) {
            Model.CancelEditor();
        }
        let language_caption: Vec<u8> = nativeInit<Vec<u8>>({});
        BuilderPrint(nativeRef(language_caption), "Language: %", TextDetection.LanguageName());
        let value = BuilderFinish(language_caption);
        if (Action(session, 440n, value, nativeInit<Rectangle>({x: x, y: body.y + 82.0, width: 184.0, height: 34.0}), available && TextDetection.language_count > 1n, EnteTheme.ClassFilterChip)) {
            TextDetection.language_index = (TextDetection.language_index + 1n) % TextDetection.language_count;
            TextDetection.Set(nativeSlice(TextDetection.language), TextUntilNul(nativeSlice(TextDetection.languages[TextDetection.language_index])));
            Model.BeginText();
        }
        Model.Release(value);
        Label(session, 441n, "Drag across words to select · recognition stays on this device", nativeInit<Rectangle>({x: x + 196.0, y: body.y + 88.0, width: width - 196.0, height: 24.0}), 13n, EnteTheme.ClassTextMuted);
        let image = (photo.display[0n] !== 0n ? Desktop.SliceText(nativeSlice(photo.display, 0n, photo.display_size)) : Desktop.SliceText(nativeSlice(photo.thumbnail, 0n, photo.thumbnail_size)));
        let canvas = nativeInit<Rectangle>({x: x, y: body.y + 128.0, width: width, height: body.height - 244.0});
        const shown = TextDetection.PreviewBounds(canvas);
        if (shown.width > 0.0 && shown.height > 0.0) {
            <ImageView session={session} props={{key: 5400000n, asset_path: image,
                alt_text: "Select detected text in photo", bounds: shown, fit: Image.ImageFit.ImageFitContain}}/>;
            TextDetection.UpdatePointer(session, shown, ready);
            for (let region = s32(0); region < TextDetection.count; region += s32(1)) {
                <BoxView session={session} props={{key: u64(5400100n + region), bounds: TextDetection.HitBounds(region, shown),
                    border: {r: 70n, g: 150n, b: 240n, a: 220n},
                    fill: TextDetection.words[region].picked ? {r: 70n, g: 150n, b: 240n, a: 110n} : {r: 0n, g: 0n, b: 0n, a: 0n}}}/>;
            }
        }
        Desktop.Record(442n, "Detected text area", canvas, ready);
        LabelWrapped(session, 443n, TextUntilNul(nativeSlice(TextDetection.selected)), nativeInit<Rectangle>({x: x, y: body.y + body.height - 104.0, width: width, height: 96.0}), 14n);
    } else if (Model.editor === "image_crop" || Model.editor === "video_crop") {
        CropEditor(session, body);
    } else if (Model.editor === "video") {
        VideoEditor(session, body);
    } else if (Model.editor === "image") {
        ImageEditor(session, body);
    } else if (Model.editor === "search_help") {
        let card_w: float32 = 640.0;
        if (width < card_w) {
            card_w = width;
        }
        FillBox(session, 9520n, nativeInit<Rectangle>({x: x, y: body.y, width: card_w, height: 412.0}), EnteTheme.BgPanel, 14.0, EnteTheme.BorderHairline);
        Label(session, 310n, "Search filters", nativeInit<Rectangle>({x: x + 22.0, y: body.y + 20.0, width: card_w - 44.0, height: 28.0}), 20n, EnteTheme.ClassTextHeading);
        let tips: [string, string, string, string, string, string, string, string, string] = ["Combine filters to narrow results. Dates use capture time in UTC.", "type:photo, type:video or type:live   ·   is:favorite or is:archived", "album:\"Summer trip\"   ·   tag:family   ·   name:IMG", "caption:\"birthday cake\"   ·   has:location   ·   has:tags", "year:2024   ·   on:2024-06-15", "from:2024-06-01 to:2024-06-30 includes both days.", "-tag:work excludes a match. Quotes keep a phrase together.", "Save search creates a smart album that updates automatically.", "place:\"Home\"   ·   near:-25.3,-57.6,2 (radius in km)"];
        for (let i = s32(0n); i <= 8n; i += s32(1n)) {
            Label(session, u64(711n + i), tips[i], nativeInit<Rectangle>({x: x + 22.0, y: body.y + 62.0 + float32(i) * 31.0, width: card_w - 44.0, height: 24.0}), 13n, (i === 0n ? EnteTheme.ClassTextMuted : 0n));
        }
        if (Action(session, 319n, "Back", nativeInit<Rectangle>({x: x + 22.0, y: body.y + 356.0, width: 94.0, height: 36.0}), true, EnteTheme.ClassPrimaryBtn)) {
            Model.CancelEditor();
        }
    } else if (Model.editor === "similar_cleanup") {
        let card_w: float32 = 520.0;
        if (width < card_w) {
            card_w = width;
        }
        FillBox(session, 9521n, nativeInit<Rectangle>({x: x, y: body.y, width: card_w, height: 240.0}), EnteTheme.BgPanel, 14.0, EnteTheme.BorderHairline);
        Label(session, 672n, "Keep reference and preserve albums", nativeInit<Rectangle>({x: x + 22.0, y: body.y + 22.0, width: card_w - 44.0, height: 28.0}), 20n, EnteTheme.ClassTextHeading);
        let explanation: Vec<u8> = nativeInit<Vec<u8>>({});
        BuilderPrint(nativeRef(explanation), "Move % selected matches to recoverable Trash?", Model.picked_count);
        let text = BuilderFinish(explanation);
        Label(session, 673n, text, nativeInit<Rectangle>({x: x + 22.0, y: body.y + 62.0, width: card_w - 44.0, height: 26.0}), 15n);
        Model.Release(text);
        Label(session, 674n, "Their regular albums and covers will use the reference photo.", nativeInit<Rectangle>({x: x + 22.0, y: body.y + 98.0, width: card_w - 44.0, height: 22.0}), 13n, EnteTheme.ClassTextMuted);
        Label(session, 675n, "Unselected matches stay as they are. Original files remain recoverable.", nativeInit<Rectangle>({x: x + 22.0, y: body.y + 124.0, width: card_w - 44.0, height: 22.0}), 13n, EnteTheme.ClassTextDim);
        if (Action(session, 676n, "Keep reference", nativeInit<Rectangle>({x: x + 22.0, y: body.y + 178.0, width: 154.0, height: 36.0}), Model.AppLockReady(), EnteTheme.ClassPrimaryBtn)) {
            Model.ConfirmSimilarCleanup();
        }
        if (Action(session, 677n, "Cancel", nativeInit<Rectangle>({x: x + 186.0, y: body.y + 178.0, width: 96.0, height: 36.0}), !Model.loading) || key === Input.KeyEscape) {
            Model.CancelEditor();
        }
    } else if (Model.editor === "album_delete_confirm") {
        FillBox(session, 9450n, viewport, EnteTheme.Scrim);
        let card_w: float32 = 480.0;
        if (viewport.width - 48.0 < card_w) {
            card_w = viewport.width - 48.0;
        }
        if (card_w < 320.0) {
            card_w = 320.0;
        }
        let card_h: float32 = 224.0;
        let cx = viewport.x + (viewport.width - card_w) / 2.0;
        let cy = viewport.y + (viewport.height - card_h) / 2.0;
        FillBox(session, 9451n, nativeInit<Rectangle>({x: cx, y: cy, width: card_w, height: card_h}), EnteTheme.BgPanel, 14.0, EnteTheme.BorderSubtle);
        Label(session, 9452n, "Delete album?", nativeInit<Rectangle>({x: cx + 22.0, y: cy + 20.0, width: card_w - 44.0, height: 28.0}), 20n, EnteTheme.ClassTextHeading);
        let desc: Vec<u8> = nativeInit<Vec<u8>>({});
        BuilderPrint(nativeRef(desc), "Delete \"%\"? Choose whether to keep its photos in your library or also move them to Trash.", (Model.target_album[0n] !== 0n ? TextUntilNul(nativeSlice(Model.target_album)) : TextUntilNul(nativeSlice(Model.album))));
        let desc_txt = BuilderFinish(desc);
        LabelWrapped(session, 9453n, desc_txt, nativeInit<Rectangle>({x: cx + 22.0, y: cy + 58.0, width: card_w - 44.0, height: 66.0}), 14n, EnteTheme.ClassTextMuted);
        Model.Release(desc_txt);
        let by = cy + card_h - 54.0;
        if (Action(session, 9456n, "Delete photos", nativeInit<Rectangle>({x: cx + card_w - 166.0, y: by, width: 144.0, height: 36.0}), !Model.loading, EnteTheme.ClassDangerBtn, Icons.Trash())) {
            Model.ConfirmAlbumDelete(true);
        }
        if (Action(session, 9454n, "Keep photos", nativeInit<Rectangle>({x: cx + card_w - 296.0, y: by, width: 120.0, height: 36.0}), !Model.loading, EnteTheme.ClassSubtleBtn)) {
            Model.ConfirmAlbumDelete(false);
        }
        if (Action(session, 9455n, "Cancel", nativeInit<Rectangle>({x: cx + 22.0, y: by, width: 86.0, height: 36.0}), !Model.loading, EnteTheme.ClassSubtleBtn) || key === Input.KeyEscape) {
            Model.CancelEditor();
        }
        return 0n;
    } else if (is_modal) {
        ModalDialog(session, viewport, key, modifiers, typed);
        return 0n;
    } else if (Model.view === "hidden" && Model.vault_configured && !Model.vault_unlocked) {
        // Centered Ente-style locked vault card (only when a Hidden password is configured)
        let card_w: float32 = 440.0;
        if (width < card_w) {
            card_w = width;
        }
        let cx = x + (width - card_w) / 2.0;
        let cy = body.y + 84.0;
        FillBox(session, 9530n, nativeInit<Rectangle>({x: cx, y: cy, width: card_w, height: 246.0}), EnteTheme.BgPanel, 14.0, EnteTheme.BorderHairline);
        FillBox(session, 9531n, nativeInit<Rectangle>({x: cx + card_w / 2.0 - 26.0, y: cy + 26.0, width: 52.0, height: 52.0}), EnteTheme.AccentSoft, 26.0);
        IconAt(session, 9532n, Icons.EyeClose(), nativeInit<Rectangle>({x: cx + card_w / 2.0 - 13.0, y: cy + 39.0, width: 26.0, height: 26.0}), EnteTheme.Accent);
        Label(session, 290n, "Hidden is locked", nativeInit<Rectangle>({x: cx + 24.0, y: cy + 92.0, width: card_w - 48.0, height: 28.0}), 20n, EnteTheme.ClassTextHeading);
        LabelWrapped(session, 291n, "Enter your local password to view and unhide your hidden albums and photos.", nativeInit<Rectangle>({x: cx + 24.0, y: cy + 124.0, width: card_w - 48.0, height: 40.0}), 13n, EnteTheme.ClassTextMuted);
        if (Action(session, 292n, "Unlock Hidden", nativeInit<Rectangle>({x: cx + 24.0, y: cy + 178.0, width: card_w - 48.0, height: 40.0}), !Model.loading, EnteTheme.ClassPrimaryBtn, Icons.Lock())) {
            Model.BeginEdit("vault_unlock", "Unlock Hidden", "", "Your local Hidden password");
        }
    } else if (Model.view === "sync") {
        SyncSettingsView(session, body);
    } else if (Model.view === "map" && !Map.gallery) {
        OfflineMap(session, body);
    } else if (Model.CatalogView()) {
        // Ente Visual Cover Card Grid for Albums, Places, People, Auto-add people
        if (Model.view === "auto_people") {
            Label(session, 473n, "Auto-add people", nativeInit<Rectangle>({x: x, y: body.y, width: width, height: 28.0}), 22n, EnteTheme.ClassTextHeading);
            Label(session, 474n, "Choose named people; new indexed matches join this album", nativeInit<Rectangle>({x: x, y: body.y + 30.0, width: width, height: 22.0}), 13n, EnteTheme.ClassTextMuted);
            let step = (width - 24.0) / 3.0;
            if (Action(session, 475n, "Save people", nativeInit<Rectangle>({x: x, y: body.y + 60.0, width: step, height: 34.0}), !Model.loading, EnteTheme.ClassPrimaryBtn)) {
                Model.Request((Model.auto_remove ? "album_auto_people_remove" : "album_auto_people"));
            }
            if (Action(session, 476n, "Cancel", nativeInit<Rectangle>({x: x + step + 12.0, y: body.y + 60.0, width: step, height: 34.0}), !Model.loading)) {
                Model.AutoBack();
            }
            if (Action(session, 477n, "Deselect all", nativeInit<Rectangle>({x: x + 2.0 * (step + 12.0), y: body.y + 60.0, width: step, height: 34.0}), !Model.loading)) {
                Model.ClearSelection();
            }
            body.y = body.y + (104.0);
            body.height = body.height - (104.0);
            if (Action(session, 478n, (Model.auto_remove ? "Remove previously auto-added photos" : "Keep previously auto-added photos"), nativeInit<Rectangle>({x: x, y: body.y, width: width, height: 34.0}), !Model.loading, EnteTheme.ClassFilterChip)) {
                Model.auto_remove = !Model.auto_remove;
            }
            body.y = body.y + (42.0);
            body.height = body.height - (42.0);
            if (Action(session, 456n, "Previous people", nativeInit<Rectangle>({x: x, y: body.y, width: 136.0, height: 32.0}), !Model.loading && Model.offset > 0n, EnteTheme.ClassFilterChip)) {
                Model.PeoplePage(-1n);
            }
            if (Action(session, 457n, "More people", nativeInit<Rectangle>({x: x + 144.0, y: body.y, width: 126.0, height: 32.0}), !Model.loading && Model.offset + 60n < Model.people_count, EnteTheme.ClassFilterChip)) {
                Model.PeoplePage(1n);
            }
            let choices: Vec<u8> = nativeInit<Vec<u8>>({});
            BuilderPrint(nativeRef(choices), "% people selected", Model.picked_count);
            let label = BuilderFinish(choices);
            Label(session, 479n, label, nativeInit<Rectangle>({x: x + 280.0, y: body.y + 6.0, width: width - 280.0, height: 22.0}), 13n, EnteTheme.ClassTextMuted);
            Model.Release(label);
            body.y = body.y + (42.0);
            body.height = body.height - (42.0);
        } else if (Model.view === "people") {
            Label(session, 9610n, "People", nativeInit<Rectangle>({x: x, y: body.y, width: 200.0, height: 28.0}), 22n, EnteTheme.ClassTextHeading);
            Label(session, 450n, TextUntilNul(nativeSlice(Model.people_status)), nativeInit<Rectangle>({x: x, y: body.y + 30.0, width: width, height: 20.0}), 13n, EnteTheme.ClassTextMuted);
            Label(session, 451n, "Face groups are suggestions; name, merge or correct them", nativeInit<Rectangle>({x: x, y: body.y + 52.0, width: width, height: 20.0}), 12n, EnteTheme.ClassTextDim);
            let by = body.y + 80.0;
            if (Action(session, 452n, (Model.people_processing ? "Pause indexing" : ((Model.people_enabled ? "Resume indexing" : "Enable People"))), nativeInit<Rectangle>({x: x, y: by, width: 156.0, height: 34.0}), !Model.loading, EnteTheme.ClassPrimaryBtn)) {
                Model.Apply((Model.people_processing ? "people_pause" : "people_enable"));
            }
            if (Action(session, 453n, "Retry unavailable", nativeInit<Rectangle>({x: x + 166.0, y: by, width: 144.0, height: 34.0}), !Model.loading && Model.people_enabled && !Model.people_working, EnteTheme.ClassFilterChip)) {
                Model.Apply("people_retry");
            }
            if (Action(session, 454n, "Disable People", nativeInit<Rectangle>({x: x + 318.0, y: by, width: 130.0, height: 34.0}), !Model.loading && Model.people_enabled, EnteTheme.ClassFilterChip)) {
                Model.Apply("people_disable");
            }
            if (Action(session, 455n, (Model.people_mode === "active" ? "Show ignored" : "Show active"), nativeInit<Rectangle>({x: x + 456.0, y: by, width: 128.0, height: 34.0}), !Model.loading && Model.people_enabled, EnteTheme.ClassFilterChip)) {
                Model.people_mode = (Model.people_mode === "active" ? "ignored" : "active");
                Model.offset = 0n;
                Model.scroll = 0n;
                Model.Request();
            }
            body.y = body.y + (126.0);
            body.height = body.height - (126.0);
        } else if (Model.view === "places") {
            Label(session, 9611n, "Places", nativeInit<Rectangle>({x: x, y: body.y, width: 160.0, height: 28.0}), 22n, EnteTheme.ClassTextHeading);
            Label(session, 422n, "Named areas · matches update automatically", nativeInit<Rectangle>({x: x + 92.0, y: body.y + 7.0, width: width - 220.0, height: 20.0}), 13n, EnteTheme.ClassTextMuted);
            if (Action(session, 421n, "New place", nativeInit<Rectangle>({x: x + width - 118.0, y: body.y - 2.0, width: 118.0, height: 34.0}), !Model.loading, EnteTheme.ClassPrimaryBtn, Icons.Add())) {
                Model.BeginPlace();
            }
            body.y = body.y + (46.0);
            body.height = body.height - (46.0);
        } else {
            // Ente Albums Header Bar
            Label(session, 9612n, "Albums", nativeInit<Rectangle>({x: x, y: body.y, width: 120.0, height: 28.0}), 22n, EnteTheme.ClassTextHeading);
            if (Action(session, 200n, "New album", nativeInit<Rectangle>({x: x + width - 124.0, y: body.y - 2.0, width: 124.0, height: 34.0}), !Model.loading, EnteTheme.ClassPrimaryBtn, Icons.Add())) {
                Model.BeginEdit("album_create", "Create album", "", "An empty album stays in your library until you add photos");
            }
            let fy = body.y + 42.0;
            let fx = x;
            if (Action(session, 201n, "Active", nativeInit<Rectangle>({x: fx, y: fy, width: 74.0, height: 32.0}), !Model.loading, (Model.album_mode === "active" ? EnteTheme.ClassFilterChipActive : EnteTheme.ClassFilterChip))) {
                Model.album_mode = "active";
                Model.Find();
            }
            fx += 82.0;
            if (Action(session, 9613n, "Archived", nativeInit<Rectangle>({x: fx, y: fy, width: 90.0, height: 32.0}), !Model.loading, (Model.album_mode === "archived" ? EnteTheme.ClassFilterChipActive : EnteTheme.ClassFilterChip))) {
                Model.album_mode = "archived";
                Model.Find();
            }
            fx += 98.0;
            if (Action(session, 9614n, "Empty", nativeInit<Rectangle>({x: fx, y: fy, width: 74.0, height: 32.0}), !Model.loading, (Model.album_mode === "empty" ? EnteTheme.ClassFilterChipActive : EnteTheme.ClassFilterChip))) {
                Model.album_mode = "empty";
                Model.Find();
            }
            fx += 82.0;
            if (Action(session, 9615n, "Hidden", nativeInit<Rectangle>({x: fx, y: fy, width: 92.0, height: 32.0}), !Model.loading, EnteTheme.ClassFilterChip, Icons.EyeClose())) {
                Model.Navigate("hidden");
            }
            fx += 106.0;
            let ordering = (Model.album_sort === "name" ? "Sort: Name" : ((Model.album_sort === "newest" ? "Sort: Newest" : "Sort: Oldest")));
            if (fx + 120.0 <= x + width) {
                if (Action(session, 202n, ordering, nativeInit<Rectangle>({x: fx, y: fy, width: 118.0, height: 32.0}), !Model.loading, EnteTheme.ClassFilterChip)) {
                    Model.AlbumSort();
                }
                fx += 126.0;
            }
            if (fx + 132.0 <= x + width) {
                if (Action(session, 504n, (Model.slide_picking ? "Cancel" : "Slideshow"), nativeInit<Rectangle>({x: fx, y: fy, width: 110.0, height: 32.0}), !Model.loading, (Model.slide_picking ? EnteTheme.ClassFilterChipActive : EnteTheme.ClassFilterChip), Icons.Play())) {
                    Model.slide_picking = !Model.slide_picking;
                    VecClear(Model.slide_albums);
                    Model.slide_album_count = 0n;
                }
                fx += 118.0;
            }
            if (Model.slide_picking && fx + 126.0 <= x + width) {
                if (Action(session, 505n, "Play selected", nativeInit<Rectangle>({x: fx, y: fy, width: 126.0, height: 32.0}), !Model.loading && Model.slide_album_count > 0n, EnteTheme.ClassPrimaryBtn, Icons.Play())) {
                    Model.BeginSlides(true);
                }
            }
            body.y = body.y + (88.0);
            body.height = body.height - (88.0);
        }
        // Visual Cover Grid (Ente Albums / Places / People)
        let gap: float32 = 16.0;
        let cols = s32((width + gap) / 206.0);
        if (cols < 2n) {
            cols = 2n;
        }
        if (cols > 6n) {
            cols = 6n;
        }
        let card_w = (width - float32(cols - 1n) * gap) / float32(cols);
        let card_h = card_w + 54.0;
        let show_new_card = Model.view === "albums" && !Model.slide_picking;
        let total_cards = Model.album_count + ((show_new_card ? 1n : 0n));
        let rows = (total_cards + cols - 1n) / cols;
        let props: Scroll.Props = nativeInit<Scroll.Props>({});
        props.key = 80n;
        props.bounds = body;
        props.content_height = s32(float32(rows) * (card_h + gap) + 24.0);
        props.scroll_offset = Model.scroll;
        <ScrollView session={session} props={props} children={(scrolling: Scroll.ScrollResult): void => {
            Model.scroll = scrolling.scroll_offset;
            let is_people = Model.view === "people" || Model.view === "auto_people";
            let cover_radius: float32 = (is_people ? 22.0 : 12.0);
            let pointer = Input.PointerSample(session);
            let secondary = Input.SecondaryPointerSample(session);
            for (let i = s32(0n); i <= Model.album_count - 1n; i += s32(1n)) {
                let col = i % cols;
                let row = i / cols;
                let cx = x + float32(col) * (card_w + gap);
                let cy = body.y + float32(row) * (card_h + gap) - float32(Model.scroll);
                if (cy + card_h < body.y || cy > body.y + body.height) {
                    continue;
                }
                let item = nativeRef(Model.catalog[i]);
                let picked_item = (Model.slide_picking && Model.SlideAlbumChosen(TextUntilNul(nativeSlice(item.name)))) || (Model.view === "auto_people" && Model.IsPicked(TextUntilNul(nativeSlice(item.id))));
                let border_c = (picked_item ? EnteTheme.Accent : EnteTheme.BorderHairline);
                let card_rect = nativeInit<Rectangle>({x: cx, y: cy, width: card_w, height: card_h});
                FillBox(session, u64(9200n + i * 5n), nativeInit<Rectangle>({x: cx, y: cy, width: card_w, height: card_w}), EnteTheme.BgPanel, cover_radius, border_c);
                let thumb = TextUntilNul(nativeSlice(item.thumbnail));
                if (thumb !== "") {
                    let inset: float32 = (picked_item ? 3.0 : 1.0);
                    ImageAt(session, u64(2000000n + i), thumb, TextUntilNul(nativeSlice(item.name)), nativeInit<Rectangle>({x: cx + inset, y: cy + inset, width: card_w - inset * 2.0, height: card_w - inset * 2.0}), true, cover_radius - 1.0);
                } else {
                    let ic = (is_people ? Icons.User() : ((item.place ? Icons.Location() : Icons.Album())));
                    IconAt(session, u64(9201n + i * 5n), ic, nativeInit<Rectangle>({x: cx + (card_w - 36.0) / 2.0, y: cy + (card_w - 36.0) / 2.0, width: 36.0, height: 36.0}), EnteTheme.Dim);
                }
                if (picked_item) {
                    FillBox(session, u64(9202n + i * 5n), nativeInit<Rectangle>({x: cx + 10.0, y: cy + 10.0, width: 24.0, height: 24.0}), EnteTheme.Accent, 12.0);
                    IconAt(session, u64(9203n + i * 5n), Icons.CheckFilled(), nativeInit<Rectangle>({x: cx + 12.0, y: cy + 12.0, width: 20.0, height: 20.0}), nativeInit<Color>({r: 5n, g: 24n, b: 13n, a: 255n}));
                }
                if (!is_people && !Model.slide_picking && secondary.released && Input.PointInBounds(pointer.x, pointer.y, body) && Input.PointInBounds(pointer.x, pointer.y, card_rect)) {
                    Desktop.OpenAlbumMenu(item, pointer.x, pointer.y);
                }
                if (PhotoHit(session, s32(100n + i), TextUntilNul(nativeSlice(item.name)), card_rect)) {
                    Desktop.album_menu_open = false;
                    if (Model.slide_picking) {
                        Model.SlideAlbumToggle(TextUntilNul(nativeSlice(item.name)));
                        break;
                    }
                    if (Model.view === "auto_people") {
                        Model.AutoPerson(TextUntilNul(nativeSlice(item.id)));
                        break;
                    }
                    Model.ClearSelection();
                    Model.search_focused = false;
                    Desktop.search_blur = true;
                    if (Model.view === "people") {
                        Model.Set(nativeSlice(Model.person), TextUntilNul(nativeSlice(item.id)));
                        Model.search[0n] = 0n;
                    } else {
                        Model.Set(nativeSlice(Model.album), TextUntilNul(nativeSlice(item.name)));
                        Model.view = "photos";
                    }
                    Model.offset = 0n;
                    Model.scroll = 0n;
                    Model.Request();
                    break;
                }
                if (!is_people && !Model.slide_picking) {
                    let more_rect = nativeInit<Rectangle>({x: cx + card_w - 36.0, y: cy + 8.0, width: 28.0, height: 28.0});
                    if (Action(session, s32(8200n + i), "Album options", more_rect, !Model.loading, EnteTheme.ClassLightboxBtn, Icons.More(), false, true)) {
                        Desktop.OpenAlbumMenu(item, more_rect.x + more_rect.width, more_rect.y + more_rect.height);
                    }
                }
                Label(session, u64(9204n + i * 5n), TextUntilNul(nativeSlice(item.name)), nativeInit<Rectangle>({x: cx + 2.0, y: cy + card_w + 8.0, width: card_w - 4.0, height: 20.0}), 14n, EnteTheme.ClassTextHeading);
                let meta: Vec<u8> = nativeInit<Vec<u8>>({});
                BuilderPrint(nativeRef(meta), "% item%", item.count, (item.count === 1n ? "" : "s"));
                if (item.pinned) {
                    BuilderPrint(nativeRef(meta), " · Pinned");
                }
                if (item.archived) {
                    BuilderPrint(nativeRef(meta), " · Archived");
                }
                if (item.place) {
                    BuilderPrint(nativeRef(meta), " · Place");
                } else if (item.smart) {
                    BuilderPrint(nativeRef(meta), " · Smart");
                }
                if (item.ignored) {
                    BuilderPrint(nativeRef(meta), " · Ignored");
                }
                let meta_txt = BuilderFinish(meta);
                Label(session, u64(2000n + i), meta_txt, nativeInit<Rectangle>({x: cx + 2.0, y: cy + card_w + 29.0, width: card_w - 4.0, height: 18.0}), 12n, EnteTheme.ClassTextMuted);
                Model.Release(meta_txt);
            }
            if (show_new_card) {
                let idx = Model.album_count;
                let col = idx % cols;
                let row = idx / cols;
                let cx = x + float32(col) * (card_w + gap);
                let cy = body.y + float32(row) * (card_h + gap) - float32(Model.scroll);
                if (cy + card_h >= body.y && cy <= body.y + body.height) {
                    FillBox(session, 9295n, nativeInit<Rectangle>({x: cx, y: cy, width: card_w, height: card_w}), EnteTheme.BgSidebar, cover_radius, EnteTheme.BorderSubtle);
                    FillBox(session, 9296n, nativeInit<Rectangle>({x: cx + (card_w - 48.0) / 2.0, y: cy + (card_w - 48.0) / 2.0, width: 48.0, height: 48.0}), EnteTheme.AccentSoft, 24.0);
                    IconAt(session, 9297n, Icons.Add(), nativeInit<Rectangle>({x: cx + (card_w - 24.0) / 2.0, y: cy + (card_w - 24.0) / 2.0, width: 24.0, height: 24.0}), EnteTheme.Accent);
                    if (PhotoHit(session, 9298n, "Create new album", nativeInit<Rectangle>({x: cx, y: cy, width: card_w, height: card_h}))) {
                        Model.BeginEdit("album_create", "Create album", "", "An empty album stays in your library until you add photos");
                    }
                    Label(session, 9299n, "New album", nativeInit<Rectangle>({x: cx + 2.0, y: cy + card_w + 8.0, width: card_w - 4.0, height: 20.0}), 14n, EnteTheme.ClassTextMuted);
                }
            }
        }}/>;
        if (Model.album_count === 0n) {
            Label(session, 90n, "No items yet.", nativeInit<Rectangle>({x: x + 4.0, y: body.y + 32.0, width: width - 8.0, height: 32.0}), 16n, EnteTheme.ClassTextMuted);
        }
    } else {
        // Photo Timeline & Contextual Subheaders
        if (Desktop.GallerySelecting() && Desktop.bulk_more_open) {
            BulkMoreStrip(session, nativeInit<Rectangle>({x: x, y: body.y, width: width, height: 48.0}));
            body.y = body.y + (56.0);
            body.height = body.height - (56.0);
        }
        // Ente's signature Horizontal Album Strip on the main Photos timeline
        if (Model.view === "photos" && Model.album[0n] === 0n && Model.search[0n] === 0n && !Desktop.GallerySelecting() && Model.album_count > 0n) {
            AlbumStrip(session, nativeInit<Rectangle>({x: x, y: body.y, width: width, height: 102.0}));
            FillBox(session, 9195n, nativeInit<Rectangle>({x: x, y: body.y + 105.0, width: width, height: 1.0}), EnteTheme.BorderHairline);
            body.y = body.y + (112.0);
            body.height = body.height - (112.0);
        }
        // Hidden albums strip inside Hidden view
        if (Model.view === "hidden" && (!Model.vault_configured || Model.vault_unlocked) && Model.album[0n] === 0n && !Desktop.GallerySelecting() && Model.album_count > 0n) {
            if (Desktop.hidden_album_start >= Model.album_count) {
                Desktop.hidden_album_start = 0n;
            }
            let h_thumb: float32 = 108.0;
            let h_gap: float32 = 14.0;
            let page_size = s32((width + h_gap) / (h_thumb + h_gap));
            if (page_size < 1n) {
                page_size = 1n;
            }
            let hdr: Vec<u8> = nativeInit<Vec<u8>>({});
            BuilderPrint(nativeRef(hdr), "Hidden albums · %", Model.album_count);
            let hdr_txt = BuilderFinish(hdr);
            Label(session, 9635n, hdr_txt, nativeInit<Rectangle>({x: x, y: body.y, width: width - 88.0, height: 24.0}), 16n, EnteTheme.ClassTextHeading);
            Model.Release(hdr_txt);
            if (Model.album_count > page_size) {
                if (Action(session, 9637n, "Previous hidden albums", nativeInit<Rectangle>({x: x + width - 80.0, y: body.y, width: 36.0, height: 24.0}), Desktop.hidden_album_start > 0n, EnteTheme.ClassIconBtn, Icons.ArrowLeft(), false, true)) {
                    Desktop.hidden_album_start = (Desktop.hidden_album_start < page_size ? 0n : Desktop.hidden_album_start - page_size);
                }
                if (Action(session, 9638n, "Next hidden albums", nativeInit<Rectangle>({x: x + width - 36.0, y: body.y, width: 36.0, height: 24.0}), Desktop.hidden_album_start + page_size < Model.album_count, EnteTheme.ClassIconBtn, Icons.Right(), false, true)) {
                    Desktop.hidden_album_start = Desktop.hidden_album_start + (page_size);
                }
            }
            body.y = body.y + (30.0);
            body.height = body.height - (30.0);
            let pointer_h = Input.PointerSample(session);
            let secondary_h = Input.SecondaryPointerSample(session);
            let end = Desktop.hidden_album_start + page_size;
            if (end > Model.album_count) {
                end = Model.album_count;
            }
            let hx = x;
            let hy = body.y + 2.0;
            for (let i = Desktop.hidden_album_start; i <= end - 1n; i += s32(1n)) {
                let item = nativeRef(Model.catalog[i]);
                let thumb = TextUntilNul(nativeSlice(item.thumbnail));
                let rect = nativeInit<Rectangle>({x: hx, y: hy, width: h_thumb, height: h_thumb + 40.0});
                FillBox(session, u64(9700n + i * 6n), nativeInit<Rectangle>({x: hx, y: hy, width: h_thumb, height: h_thumb}), EnteTheme.BgCard, 12.0, EnteTheme.BorderSubtle);
                if (thumb !== "") {
                    ImageAt(session, u64(9701n + i * 6n), thumb, TextUntilNul(nativeSlice(item.name)), nativeInit<Rectangle>({x: hx + 1.0, y: hy + 1.0, width: h_thumb - 2.0, height: h_thumb - 2.0}), true, 11.0);
                } else {
                    IconAt(session, u64(9702n + i * 6n), Icons.Album(), nativeInit<Rectangle>({x: hx + 38.0, y: hy + 38.0, width: 32.0, height: 32.0}), EnteTheme.Dim);
                }
                if (secondary_h.released && Input.PointInBounds(pointer_h.x, pointer_h.y, rect)) {
                    Desktop.OpenAlbumMenu(item, pointer_h.x, pointer_h.y);
                }
                if (PhotoHit(session, s32(8300n + i), TextUntilNul(nativeSlice(item.name)), rect)) {
                    Desktop.album_menu_open = false;
                    Model.ClearSelection();
                    Model.search_focused = false;
                    Desktop.search_blur = true;
                    Model.Set(nativeSlice(Model.album), TextUntilNul(nativeSlice(item.name)));
                    Model.offset = 0n;
                    Model.scroll = 0n;
                    Model.Request();
                    break;
                }
                let more_h = nativeInit<Rectangle>({x: hx + h_thumb - 28.0, y: hy + 6.0, width: 22.0, height: 22.0});
                if (Action(session, s32(8400n + i), "Hidden album options", more_h, !Model.loading, EnteTheme.ClassLightboxBtn, Icons.More(), false, true)) {
                    Desktop.OpenAlbumMenu(item, more_h.x + more_h.width, more_h.y + more_h.height);
                }
                Label(session, u64(9703n + i * 6n), TextUntilNul(nativeSlice(item.name)), nativeInit<Rectangle>({x: hx + 2.0, y: hy + h_thumb + 6.0, width: h_thumb - 4.0, height: 18.0}), 13n, EnteTheme.ClassTextHeading);
                let cnt: Vec<u8> = nativeInit<Vec<u8>>({});
                BuilderPrint(nativeRef(cnt), "% item%", item.count, (item.count === 1n ? "" : "s"));
                let cnt_txt = BuilderFinish(cnt);
                Label(session, u64(9704n + i * 6n), cnt_txt, nativeInit<Rectangle>({x: hx + 2.0, y: hy + h_thumb + 24.0, width: h_thumb - 4.0, height: 16.0}), 11n, EnteTheme.ClassTextMuted);
                Model.Release(cnt_txt);
                hx += h_thumb + h_gap;
            }
            FillBox(session, 9636n, nativeInit<Rectangle>({x: x, y: body.y + 154.0, width: width, height: 1.0}), EnteTheme.BorderHairline);
            body.y = body.y + (164.0);
            body.height = body.height - (164.0);
        }
        // Contextual headers for sub-views
        if (Model.view === "similar_groups") {
            Label(session, 680n, "Similar groups", nativeInit<Rectangle>({x: x, y: body.y, width: width, height: 28.0}), 20n, EnteTheme.ClassTextHeading);
            Label(session, 681n, "Open a reference to review matches · approximate discovery may miss a set", nativeInit<Rectangle>({x: x, y: body.y + 30.0, width: width, height: 22.0}), 13n, EnteTheme.ClassTextMuted);
            body.y = body.y + (60.0);
            body.height = body.height - (60.0);
        } else if (Model.view === "similar") {
            Label(session, 670n, "Similar photos", nativeInit<Rectangle>({x: x, y: body.y, width: width - 190.0, height: 28.0}), 20n, EnteTheme.ClassTextHeading);
            if (Action(session, 682n, "All similar groups", nativeInit<Rectangle>({x: x + width - 166.0, y: body.y - 2.0, width: 166.0, height: 34.0}), !Model.loading, EnteTheme.ClassFilterChip)) {
                Model.SimilarGroups();
            }
            Label(session, 671n, "Select unwanted matches, then keep the reference with their albums", nativeInit<Rectangle>({x: x, y: body.y + 30.0, width: width, height: 22.0}), 13n, EnteTheme.ClassTextMuted);
            body.y = body.y + (60.0);
            body.height = body.height - (60.0);
            if (Model.picked_count > 0n) {
                if (Action(session, 678n, "Keep reference & albums", nativeInit<Rectangle>({x: x, y: body.y, width: 210.0, height: 34.0}), !Model.loading && Model.semantic_enabled, EnteTheme.ClassPrimaryBtn)) {
                    Model.CleanupSimilar();
                }
                body.y = body.y + (42.0);
                body.height = body.height - (42.0);
            }
        } else if (Model.view === "large") {
            Label(session, 665n, "Large files · over 10 MiB", nativeInit<Rectangle>({x: x, y: body.y, width: width, height: 26.0}), 20n, EnteTheme.ClassTextHeading);
            let choices: [string, string, string] = ["All files", "Photos only", "Videos only"];
            for (let i = s32(0n); i <= s32(2n); i += s32(1n)) {
                let cls: s32 = (Model.large_type === i ? EnteTheme.ClassFilterChipActive : EnteTheme.ClassFilterChip);
                if (Action(session, 666n + i, choices[i], nativeInit<Rectangle>({x: x + float32(i) * 124.0, y: body.y + 34.0, width: 116.0, height: 32.0}), !Model.loading && Model.large_type !== i, cls)) {
                    Model.LargeType(i);
                }
            }
            body.y = body.y + (76.0);
            body.height = body.height - (76.0);
        } else if (Model.view === "people") {
            Label(session, 458n, (Model.person_name[0n] !== 0n ? TextUntilNul(nativeSlice(Model.person_name)) : "Unnamed person"), nativeInit<Rectangle>({x: x, y: body.y, width: width, height: 28.0}), 22n, EnteTheme.ClassTextHeading);
            let by = body.y + 34.0;
            if (Action(session, 459n, "All people", nativeInit<Rectangle>({x: x, y: by, width: 108.0, height: 32.0}), !Model.loading, EnteTheme.ClassFilterChip, Icons.ArrowLeft())) {
                Model.PeopleBack();
            }
            if (Action(session, 460n, "Name or merge", nativeInit<Rectangle>({x: x + 116.0, y: by, width: 134.0, height: 32.0}), !Model.loading && Model.matches > 0n, EnteTheme.ClassFilterChip)) {
                Model.BeginEdit("person_name", "Name this person", TextUntilNul(nativeSlice(Model.person_name)), "Using an existing person's name merges the groups");
            }
            if (Action(session, 461n, (Model.person_ignored ? "Unignore" : "Ignore"), nativeInit<Rectangle>({x: x + 258.0, y: by, width: 96.0, height: 32.0}), !Model.loading && Model.matches > 0n, EnteTheme.ClassFilterChip)) {
                Model.Apply("person_ignore");
            }
            if (Action(session, 465n, "Memory Lane", nativeInit<Rectangle>({x: x + 362.0, y: by, width: 124.0, height: 32.0}), !Model.loading && Model.matches > 0n && !Model.person_ignored, EnteTheme.ClassPrimaryBtn)) {
                Model.MemoryLane();
            }
            if (Action(session, 466n, "Birth date", nativeInit<Rectangle>({x: x + 494.0, y: by, width: 102.0, height: 32.0}), !Model.loading && Model.matches > 0n, EnteTheme.ClassFilterChip)) {
                Model.BeginEdit("person_birth", "Person's birth date", TextUntilNul(nativeSlice(Model.person_birth)), "YYYY-MM-DD; optional");
            }
            if (Model.picked_count > 0n) {
                if (Action(session, 462n, "Not this person", nativeInit<Rectangle>({x: x, y: by + 40.0, width: 146.0, height: 32.0}), !Model.loading, EnteTheme.ClassDangerBtn)) {
                    Model.Apply("person_remove");
                }
                body.y = body.y + (40.0);
                body.height = body.height - (40.0);
            }
            body.y = body.y + (78.0);
            body.height = body.height - (78.0);
        } else if (Model.view === "lane") {
            Label(session, 467n, "Memory Lane", nativeInit<Rectangle>({x: x, y: body.y, width: width - 190.0, height: 28.0}), 22n, EnteTheme.ClassTextHeading);
            if (Action(session, 506n, "Play Memory Lane", nativeInit<Rectangle>({x: x + width - 172.0, y: body.y - 2.0, width: 172.0, height: 34.0}), !Model.loading && Model.lane_count >= 2n, EnteTheme.ClassPrimaryBtn, Icons.Play())) {
                Model.BeginSlides();
            }
            let caption: Vec<u8> = nativeInit<Vec<u8>>({});
            if (Model.lane_count >= 2n) {
                BuilderPrint(nativeRef(caption), "% · %", TextUntilNul(nativeSlice(Model.person_name)), Model.lane_year);
                if (Model.current_year > Model.lane_year) {
                    BuilderPrint(nativeRef(caption), " · % years ago", Model.current_year - Model.lane_year);
                }
                if (Model.person_birth[0n] !== 0n) {
                    let birth_year = DateNumber(TextUntilNul(nativeSlice(Model.person_birth)), 0n, 4n);
                    BuilderPrint(nativeRef(caption), " · turned % that year", Model.lane_year - birth_year);
                }
            } else {
                BuilderPrint(nativeRef(caption), "Needs four eligible photos in each of two years");
            }
            let text = BuilderFinish(caption);
            Label(session, 468n, text, nativeInit<Rectangle>({x: x, y: body.y + 30.0, width: width, height: 22.0}), 13n, EnteTheme.ClassTextMuted);
            Model.Release(text);
            let by = body.y + 60.0;
            if (Action(session, 469n, "Back to person", nativeInit<Rectangle>({x: x, y: by, width: 138.0, height: 32.0}), !Model.loading, EnteTheme.ClassFilterChip, Icons.ArrowLeft())) {
                Model.view = "people";
                Model.selected = -1n;
                Model.offset = 0n;
                Model.scroll = 0n;
                Model.Request();
            }
            if (Action(session, 470n, "Previous year", nativeInit<Rectangle>({x: x + 146.0, y: by, width: 126.0, height: 32.0}), !Model.loading && Model.lane_count > 0n && Model.lane_year !== Model.lane_years[0n], EnteTheme.ClassFilterChip)) {
                Model.LaneYear(-1n);
            }
            if (Action(session, 471n, "Next year", nativeInit<Rectangle>({x: x + 280.0, y: by, width: 108.0, height: 32.0}), !Model.loading && Model.lane_count > 0n && Model.lane_year !== Model.lane_years[Model.lane_count - 1n], EnteTheme.ClassFilterChip)) {
                Model.LaneYear(1n);
            }
            body.y = body.y + (104.0);
            body.height = body.height - (104.0);
        } else if (Model.view === "semantic") {
            Label(session, 9620n, "Semantic search", nativeInit<Rectangle>({x: x, y: body.y, width: width, height: 28.0}), 22n, EnteTheme.ClassTextHeading);
            Label(session, 430n, TextUntilNul(nativeSlice(Model.semantic_status)), nativeInit<Rectangle>({x: x, y: body.y + 30.0, width: width, height: 20.0}), 13n, EnteTheme.ClassTextMuted);
            Label(session, 431n, "Describe objects, scenes or colors in the search bar above · closest matches first", nativeInit<Rectangle>({x: x, y: body.y + 52.0, width: width, height: 20.0}), 12n, EnteTheme.ClassTextDim);
            let by = body.y + 80.0;
            if (Action(session, 432n, (Model.semantic_processing ? "Pause indexing" : ((Model.semantic_enabled ? "Resume indexing" : "Enable semantic search"))), nativeInit<Rectangle>({x: x, y: by, width: 188.0, height: 34.0}), !Model.loading, EnteTheme.ClassPrimaryBtn, Icons.Sparkles())) {
                Model.Apply((Model.semantic_processing ? "semantic_pause" : "semantic_enable"));
            }
            if (Action(session, 433n, "Retry unavailable", nativeInit<Rectangle>({x: x + 196.0, y: by, width: 146.0, height: 34.0}), !Model.loading && Model.semantic_enabled && !Model.semantic_working, EnteTheme.ClassFilterChip)) {
                Model.Apply("semantic_retry");
            }
            if (Action(session, 434n, "Disable search", nativeInit<Rectangle>({x: x + 350.0, y: by, width: 128.0, height: 34.0}), !Model.loading && Model.semantic_enabled, EnteTheme.ClassFilterChip)) {
                Model.Apply("semantic_disable");
            }
            body.y = body.y + (126.0);
            body.height = body.height - (126.0);
        } else if (Model.view === "map") {
            if (Action(session, 416n, "Back to map", nativeInit<Rectangle>({x: x, y: body.y, width: 126.0, height: 32.0}), !Model.loading, EnteTheme.ClassFilterChip, Icons.ArrowLeft())) {
                Model.MapBack();
            }
            Label(session, 417n, "Photos in the selected location", nativeInit<Rectangle>({x: x + 138.0, y: body.y + 6.0, width: width - 138.0, height: 22.0}), 13n, EnteTheme.ClassTextMuted);
            body.y = body.y + (42.0);
            body.height = body.height - (42.0);
        } else if (Model.view === "memories" && !Desktop.GallerySelecting()) {
            let text: Vec<u8> = nativeInit<Vec<u8>>({});
            BuilderPrint(nativeRef(text), "On this day · %", TextUntilNul(nativeSlice(Model.memory_date)));
            let value = BuilderFinish(text);
            Label(session, 217n, value, nativeInit<Rectangle>({x: x, y: body.y + 4.0, width: width - 136.0, height: 26.0}), 20n, EnteTheme.ClassTextHeading);
            Model.Release(value);
            if (Action(session, 218n, "Choose day", nativeInit<Rectangle>({x: x + width - 122.0, y: body.y, width: 122.0, height: 32.0}), !Model.loading, EnteTheme.ClassFilterChip, Icons.Calendar())) {
                Model.BeginEdit("memory_date", "Choose a memories day", TextUntilNul(nativeSlice(Model.memory_date)), "YYYY-MM-DD; shows the same day in earlier years");
            }
            body.y = body.y + (42.0);
            body.height = body.height - (42.0);
        } else if (Model.cover_picking && Model.album[0n] !== 0n) {
            // Ente Cover Photo Picker Banner
            FillBox(session, 9640n, nativeInit<Rectangle>({x: x, y: body.y, width: width, height: 46.0}), EnteTheme.BgSelectionBar, 10.0, EnteTheme.Accent);
            let prompt: Vec<u8> = nativeInit<Vec<u8>>({});
            BuilderPrint(nativeRef(prompt), "Select a photo to use as cover for \"%\"", TextUntilNul(nativeSlice(Model.album)));
            let prompt_txt = BuilderFinish(prompt);
            Label(session, 9641n, prompt_txt, nativeInit<Rectangle>({x: x + 14.0, y: body.y + 13.0, width: width - 252.0, height: 22.0}), 14n, EnteTheme.ClassTextHeading);
            Model.Release(prompt_txt);
            if (Action(session, 9642n, "Reset cover", nativeInit<Rectangle>({x: x + width - 224.0, y: body.y + 7.0, width: 114.0, height: 32.0}), !Model.loading, EnteTheme.ClassFilterChip)) {
                Model.PickCover("");
            }
            if (Action(session, 9643n, "Cancel", nativeInit<Rectangle>({x: x + width - 102.0, y: body.y + 7.0, width: 90.0, height: 32.0}), !Model.loading, EnteTheme.ClassSubtleBtn)) {
                Model.CancelCoverPick();
            }
            body.y = body.y + (56.0);
            body.height = body.height - (56.0);
        } else if (Model.album[0n] !== 0n && !Desktop.GallerySelecting()) {
            // Ente Album View Header
            let hidden_album = Model.view === "hidden";
            if (Action(session, 9625n, (hidden_album ? "Hidden" : "Albums"), nativeInit<Rectangle>({x: x, y: body.y, width: 92.0, height: 32.0}), true, EnteTheme.ClassFilterChip, Icons.ArrowLeft())) {
                Model.Navigate((hidden_album ? "hidden" : "albums"));
            }
            Label(session, 48n, TextUntilNul(nativeSlice(Model.album)), nativeInit<Rectangle>({x: x + 104.0, y: body.y + 3.0, width: width - 396.0, height: 28.0}), 20n, EnteTheme.ClassTextHeading);
            let more_btn = nativeInit<Rectangle>({x: x + width - 36.0, y: body.y, width: 36.0, height: 32.0});
            if (Action(session, 9626n, "Album options", more_btn, !Model.loading, EnteTheme.ClassIconBtn, Icons.More(), false, true)) {
                Desktop.OpenCurrentAlbumMenu(more_btn.x + more_btn.width, more_btn.y + more_btn.height);
            }
            if (Action(session, 49n, (Model.AlbumPlace() ? "Rename place" : "Rename album"), nativeInit<Rectangle>({x: x + width - 156.0, y: body.y, width: 112.0, height: 32.0}), !Model.loading, EnteTheme.ClassFilterChip)) {
                Model.BeginEdit("album_rename", (Model.AlbumPlace() ? "Rename place" : "Rename album"), TextUntilNul(nativeSlice(Model.album)), "New name; originals and other albums stay intact");
            }
            if (Model.view === "photos") {
                if (Action(session, 507n, "Slideshow", nativeInit<Rectangle>({x: x + width - 272.0, y: body.y, width: 108.0, height: 32.0}), !Model.loading && Model.matches > 0n, EnteTheme.ClassPrimaryBtn, Icons.Play())) {
                    Model.BeginSlides();
                }
            }
            body.y = body.y + (40.0);
            body.height = body.height - (40.0);
            if (Model.album_description[0n] !== 0n) {
                Label(session, 208n, TextUntilNul(nativeSlice(Model.album_description)), nativeInit<Rectangle>({x: x, y: body.y, width: width, height: 22.0}), 13n, EnteTheme.ClassTextMuted);
                body.y = body.y + (26.0);
                body.height = body.height - (26.0);
            }
            // Compact album management pill row
            let ax = x;
            if (Action(session, 203n, "Description", nativeInit<Rectangle>({x: ax, y: body.y, width: 102.0, height: 30.0}), !Model.loading, EnteTheme.ClassFilterChip)) {
                Model.BeginEdit("album_description", "Album description", TextUntilNul(nativeSlice(Model.album_description)), "Describe this album");
            }
            ax += 108.0;
            let pin_label = (Model.AlbumPlace() ? Model.album_pinned ? "Unpin place" : "Pin place" : ((Model.album_pinned ? "Unpin album" : "Pin album")));
            if (Action(session, 204n, pin_label, nativeInit<Rectangle>({x: ax, y: body.y, width: 98.0, height: 30.0}), !Model.loading, (Model.album_pinned ? EnteTheme.ClassFilterChipActive : EnteTheme.ClassFilterChip))) {
                Model.Apply("album_pinned");
            }
            ax += 104.0;
            if (Model.album_filter[0n] !== 0n) {
                if (Model.AlbumPlace()) {
                    let filter = TextUntilNul(nativeSlice(Model.album_filter));
                    if (Action(session, 423n, "Edit area", nativeInit<Rectangle>({x: ax, y: body.y, width: 92.0, height: 30.0}), !Model.loading, EnteTheme.ClassFilterChip)) {
                        Model.BeginEdit("place_update", "Edit place area", nativeSlice(filter, 5n), "Latitude, longitude, radius in kilometres (0.001 to 20040)");
                    }
                } else {
                    if (Action(session, 322n, "Edit search", nativeInit<Rectangle>({x: ax, y: body.y, width: 104.0, height: 30.0}), !Model.loading, EnteTheme.ClassFilterChip)) {
                        Model.BeginEdit("album_filter", "Edit smart album search", TextUntilNul(nativeSlice(Model.album_filter)), "Combine filters");
                    }
                }
                ax += 110.0;
            } else {
                if (Action(session, 206n, (Model.album_archived ? "Unarchive album" : "Archive album"), nativeInit<Rectangle>({x: ax, y: body.y, width: 124.0, height: 30.0}), !Model.loading, EnteTheme.ClassFilterChip)) {
                    Model.Apply("album_archived");
                }
                ax += 130.0;
                let hide_lbl = (Model.album_hidden ? "Unhide album" : "Hide album");
                let hide_w: float32 = (Model.album_hidden ? 116.0 : 102.0);
                if (ax + hide_w <= x + width) {
                    if (Action(session, 9627n, hide_lbl, nativeInit<Rectangle>({x: ax, y: body.y, width: hide_w, height: 30.0}), !Model.loading, (Model.album_hidden ? EnteTheme.ClassPrimaryBtn : EnteTheme.ClassFilterChip))) {
                        Model.Apply("album_hidden");
                    }
                    ax += hide_w + 6.0;
                }
                if (Model.matches > 0n && ax + 114.0 <= x + width) {
                    if (Action(session, 205n, "Change cover", nativeInit<Rectangle>({x: ax, y: body.y, width: 112.0, height: 30.0}), !Model.loading, EnteTheme.ClassFilterChip)) {
                        let copy = Desktop.Zero513u8();
                        Model.Set(nativeSlice(copy), TextUntilNul(nativeSlice(Model.album)));
                        Model.BeginCoverPick(TextUntilNul(nativeSlice(copy)));
                    }
                    ax += 118.0;
                }
            }
            if (Model.view === "photos" && ax + 80.0 <= x + width) {
                if (Action(session, 418n, "Map", nativeInit<Rectangle>({x: ax, y: body.y, width: 74.0, height: 30.0}), !Model.loading, EnteTheme.ClassFilterChip, Icons.MapIcon())) {
                    Model.OpenMap();
                }
                ax += 80.0;
            }
            if (Model.view === "photos" && Model.album_filter[0n] === 0n && ax + 136.0 <= x + width) {
                if (Action(session, 480n, "Auto-add people", nativeInit<Rectangle>({x: ax, y: body.y, width: 130.0, height: 30.0}), true, EnteTheme.ClassFilterChip)) {
                    Model.ClearSelection();
                    Model.Request("auto_people_begin");
                }
                ax += 136.0;
            }
            if (ax + 124.0 <= x + width) {
                let del_lbl = (Model.AlbumPlace() ? "Delete place" : ((Model.album_filter[0n] !== 0n ? "Delete smart album" : "Delete album")));
                let del_w: float32 = (Model.album_filter[0n] !== 0n && !Model.AlbumPlace() ? 148.0 : 118.0);
                if (Action(session, 207n, del_lbl, nativeInit<Rectangle>({x: ax, y: body.y, width: del_w, height: 30.0}), !Model.loading, EnteTheme.ClassDangerBtn)) {
                    let copy = Desktop.Zero513u8();
                    Model.Set(nativeSlice(copy), TextUntilNul(nativeSlice(Model.album)));
                    Desktop.RequestAlbumDelete(TextUntilNul(nativeSlice(copy)), Model.matches, Model.album_filter[0n] !== 0n, Model.AlbumPlace());
                }
            }
            body.y = body.y + (40.0);
            body.height = body.height - (40.0);
        } else if (!Desktop.GallerySelecting() && (Model.search[0n] !== 0n || Model.view === "favorites" || Model.view === "videos" || Model.view === "archive" || Model.view === "uncategorized" || Model.view === "trash" || Model.view === "hidden")) {
            // Subtle section header for filtered views
            if (Model.view === "hidden" && Model.search[0n] === 0n) {
                let ht: Vec<u8> = nativeInit<Vec<u8>>({});
                if (Model.matches > 0n) {
                    BuilderPrint(nativeRef(ht), "Hidden photos · %", Model.matches);
                } else {
                    BuilderPrint(nativeRef(ht), "Hidden photos");
                }
                let ht_txt = BuilderFinish(ht);
                Label(session, 9630n, ht_txt, nativeInit<Rectangle>({x: x, y: body.y + 2.0, width: 260.0, height: 26.0}), 18n, EnteTheme.ClassTextHeading);
                Model.Release(ht_txt);
            } else {
                let vtitle = (Model.search[0n] !== 0n ? "Search results" : ((Model.view === "favorites" ? "Favorites" : ((Model.view === "videos" ? "Videos" : ((Model.view === "archive" ? "Archive" : ((Model.view === "uncategorized" ? "Uncategorized" : "Trash")))))))));
                Label(session, 9630n, vtitle, nativeInit<Rectangle>({x: x, y: body.y + 2.0, width: 200.0, height: 26.0}), 20n, EnteTheme.ClassTextHeading);
            }
            let ux = x + width;
            if (Model.JumpGallery()) {
                ux -= 118.0;
                if (Action(session, 472n, "Jump to date", nativeInit<Rectangle>({x: ux, y: body.y, width: 118.0, height: 30.0}), !Model.loading, EnteTheme.ClassFilterChip, Icons.Calendar())) {
                    Model.BeginEdit("jump_date", "Jump to date", "", "YYYY-MM-DD");
                }
                ux -= 8.0;
            }
            if (Model.search[0n] !== 0n && Model.view === "photos") {
                ux -= 112.0;
                if (Action(session, 320n, "Save search", nativeInit<Rectangle>({x: ux, y: body.y, width: 112.0, height: 30.0}), !Model.loading, EnteTheme.ClassPrimaryBtn)) {
                    Model.BeginEdit("album_smart_create", "Name this smart album", "", "Saved search; matching photos update automatically");
                }
                ux -= 8.0;
                ux -= 104.0;
                if (Action(session, 321n, "Search tips", nativeInit<Rectangle>({x: ux, y: body.y, width: 104.0, height: 30.0}), true, EnteTheme.ClassFilterChip)) {
                    Model.CancelEditor();
                    Model.editor = "search_help";
                }
            }
            body.y = body.y + (40.0);
            body.height = body.height - (40.0);
        } else if (!Desktop.GallerySelecting() && Model.view === "photos") {
            // Subtle right-aligned quick tools (Jump to date + Search tips) with minimal vertical footprint
            let ux = x + width;
            if (Model.JumpGallery()) {
                ux -= 114.0;
                if (Action(session, 472n, "Jump to date", nativeInit<Rectangle>({x: ux, y: body.y, width: 114.0, height: 28.0}), !Model.loading, EnteTheme.ClassFilterChip, Icons.Calendar())) {
                    Model.BeginEdit("jump_date", "Jump to date", "", "YYYY-MM-DD");
                }
                ux -= 8.0;
            }
            ux -= 98.0;
            if (Action(session, 321n, "Search tips", nativeInit<Rectangle>({x: ux, y: body.y, width: 98.0, height: 28.0}), true, EnteTheme.ClassFilterChip)) {
                Model.CancelEditor();
                Model.editor = "search_help";
            }
            body.y = body.y + (28.0);
            body.height = body.height - (28.0);
        }
        if (Desktop.swipe_reflow) {
            if (Model.gallery_epoch === Desktop.swipe_epoch && Model.selecting) {
                let reflow = Model.scroll + s32(body.y - Desktop.swipe_body_y);
                // Keep the anchor visible even when the selection header removes
                // gallery chrome and the scroll offset cannot go below zero.
                if (reflow < 0n) {
                    Desktop.swipe_body_inset = float32(-reflow);
                    reflow = 0n;
                }
                Model.scroll = reflow;
            }
            Desktop.swipe_reflow = false;
        }
        if (Desktop.GallerySelecting()) {
            body.y = body.y + Desktop.swipe_body_inset;
            body.height = body.height - Desktop.swipe_body_inset;
        }
        // Justified Ente Photo Mosaic Grid
        let pointer = Input.PointerSample(session);
        let total_h = Desktop.LayoutFeed(width);
        let props: Scroll.Props = nativeInit<Scroll.Props>({});
        props.key = 80n;
        props.bounds = body;
        props.content_height = s32(total_h);
        props.scroll_offset = Model.scroll;
        let swiping = Desktop.SwipeSelection(session, pointer, body);
        props.scroll_offset = Model.scroll;
        if (swiping) {
            props.input.enabled = true;
            props.input.disabled = true;
        }
        <ScrollView session={session} props={props} children={(scrolling: Scroll.ScrollResult): void => {
            Model.scroll = scrolling.scroll_offset;
            let first: s32 = 0n;
            let end = Model.count;
            while (first < end) {
                let middle = (first + end) / 2n;
                if (Desktop.item_y[middle] + Desktop.item_h[middle] < float32(Model.scroll)) {
                    first = middle + 1n;
                } else {
                    end = middle;
                }
            }
            for (let i = first; i <= Model.count - 1n; i += s32(1n)) {
                let bx = x + Desktop.item_x[i];
                let by = body.y + Desktop.item_y[i] - float32(Model.scroll);
                let bw = Desktop.item_w[i];
                let bh = Desktop.item_h[i];
                if (by - 44.0 > body.y + body.height) {
                    break;
                }
                if (Desktop.group_start[i] && by - 36.0 < body.y + body.height && by > body.y) {
                    let heading = Headings.DayHeading(Headings.DayNumber(Desktop.SliceText(nativeSlice(Model.photos[i].date, 0n, Model.photos[i].date_size))), Desktop.HeadingToday(), Desktop.HeadingLocale());
                    Desktop.Record(3000000n + i, heading, nativeInit<Rectangle>({x: x, y: by - 30.0, width: width, height: 24.0}), false);
                    Label(session, u64(3000000n + i), heading, nativeInit<Rectangle>({x: x + 2.0, y: by - 30.0, width: width - 4.0, height: 24.0}), 16n, EnteTheme.ClassTextHeading);
                    Headings.Release(heading);
                }
                if (by + bh < body.y || by > body.y + body.height) {
                    continue;
                }
                let photo: NativeRef<Model.Photo> = nativeRef(Model.photos[i]);
                let picked = Model.IsPicked(Desktop.SliceText(nativeSlice(photo.id, 0n, photo.id_size)));
                let inset: float32 = (picked ? 4.0 : 0.0);
                if (picked) {
                    FillBox(session, u64(2300000n + i), nativeInit<Rectangle>({x: bx, y: by, width: bw, height: bh}), EnteTheme.AccentSoft, 5.0, EnteTheme.Accent);
                }
                ImageAt(session, u64(1000000n + i), Desktop.SliceText(nativeSlice(photo.thumbnail, 0n, photo.thumbnail_size)), Desktop.SliceText(nativeSlice(photo.name, 0n, photo.name_size)), nativeInit<Rectangle>({x: bx + inset, y: by + inset, width: bw - inset * 2.0, height: bh - inset * 2.0}), true, (picked ? 4.0 : 3.0));
                let clicked = PhotoHit(session, s32(100n + i), Desktop.SliceText(nativeSlice(photo.name, 0n, photo.name_size)), nativeInit<Rectangle>({x: bx, y: by, width: bw, height: bh}));
                // Crisp Ente micro-overlays (selection circle, favorite heart, video/live badge)
                if (picked) {
                    FillBox(session, u64(2310000n + i), nativeInit<Rectangle>({x: bx + 8.0, y: by + 8.0, width: 22.0, height: 22.0}), EnteTheme.Accent, 11.0);
                    IconAt(session, u64(2320000n + i), Icons.CheckFilled(), nativeInit<Rectangle>({x: bx + 10.0, y: by + 10.0, width: 18.0, height: 18.0}), nativeInit<Color>({r: 5n, g: 24n, b: 13n, a: 255n}));
                } else if (Desktop.GallerySelecting()) {
                    FillBox(session, u64(2310000n + i), nativeInit<Rectangle>({x: bx + 8.0, y: by + 8.0, width: 22.0, height: 22.0}), nativeInit<Color>({r: 0n, g: 0n, b: 0n, a: 110n}), 11.0, nativeInit<Color>({r: 255n, g: 255n, b: 255n, a: 190n}));
                }
                if (photo.favorite) {
                    FillBox(session, u64(2330000n + i), nativeInit<Rectangle>({x: bx + 7.0, y: by + bh - 26.0, width: 22.0, height: 22.0}), EnteTheme.OverlayPill, 11.0);
                    IconAt(session, u64(2340000n + i), Icons.HeartFilled(), nativeInit<Rectangle>({x: bx + 11.0, y: by + bh - 22.0, width: 14.0, height: 14.0}), EnteTheme.Accent);
                }
                if (Desktop.SliceText(nativeSlice(photo.kind, 0n, photo.kind_size)) === "video") {
                    FillBox(session, u64(2100000n + i), nativeInit<Rectangle>({x: bx + bw - 62.0, y: by + 7.0, width: 55.0, height: 22.0}), EnteTheme.OverlayPill, 11.0);
                    IconAt(session, u64(2110000n + i), Icons.Play(), nativeInit<Rectangle>({x: bx + bw - 57.0, y: by + 11.0, width: 14.0, height: 14.0}), EnteTheme.White);
                    Label(session, u64(2120000n + i), "Video", nativeInit<Rectangle>({x: bx + bw - 41.0, y: by + 10.0, width: 32.0, height: 16.0}), 11n, EnteTheme.ClassTextOverlay);
                } else if (photo.live) {
                    FillBox(session, u64(2200000n + i), nativeInit<Rectangle>({x: bx + bw - 46.0, y: by + 7.0, width: 39.0, height: 22.0}), EnteTheme.OverlayPill, 11.0);
                    Label(session, u64(2210000n + i), "Live", nativeInit<Rectangle>({x: bx + bw - 39.0, y: by + 10.0, width: 28.0, height: 16.0}), 11n, EnteTheme.ClassTextOverlay);
                }
                if (Model.view === "large") {
                    let label: Vec<u8> = nativeInit<Vec<u8>>({});
                    Desktop.FormatBytes(nativeRef(label), photo.storage_size);
                    let text = BuilderFinish(label);
                    FillBox(session, u64(2400000n + i), nativeInit<Rectangle>({x: bx + 6.0, y: by + bh - 28.0, width: 74.0, height: 22.0}), EnteTheme.OverlayPill, 6.0);
                    Label(session, u64(2500000n + i), text, nativeInit<Rectangle>({x: bx + 12.0, y: by + bh - 25.0, width: 62.0, height: 18.0}), 11n, EnteTheme.ClassTextOverlay);
                    Model.Release(text);
                }
                if (Model.view === "similar_groups") {
                    let label: Vec<u8> = nativeInit<Vec<u8>>({});
                    BuilderPrint(nativeRef(label), "% similar", photo.group_size);
                    let text = BuilderFinish(label);
                    FillBox(session, u64(2400000n + i), nativeInit<Rectangle>({x: bx + 6.0, y: by + bh - 28.0, width: 82.0, height: 22.0}), EnteTheme.OverlayPill, 6.0);
                    Label(session, u64(2500000n + i), text, nativeInit<Rectangle>({x: bx + 12.0, y: by + bh - 25.0, width: 70.0, height: 18.0}), 11n, EnteTheme.ClassTextOverlay);
                    Model.Release(text);
                }
                if (clicked && !swiping) {
                    if (Model.cover_picking) {
                        Model.PickCover(Desktop.SliceText(nativeSlice(photo.id, 0n, photo.id_size)));
                    } else if (Model.selecting || (modifiers & Input.KeyModifierControl) !== 0n || (modifiers & Input.KeyModifierShift) !== 0n) {
                        Model.Pick(i, (modifiers & Input.KeyModifierShift) !== 0n);
                    } else {
                        Model.Choose(i);
                    }
                    break;
                }
            }
        }}/>;
        if (float32(Model.scroll) + body.height + 420.0 >= Desktop.feed_height) {
            Model.More();
        }
        if (Model.count === 0n) {
            let empty_msg = (Model.view === "semantic" && Model.search[0n] === 0n ? "Describe a photo in the search bar above." : ((Model.view === "hidden" && Model.album_count > 0n && Model.album[0n] === 0n ? "No individually hidden photos. Open a hidden album above or right-click it to unhide." : ((Model.total === 0n ? "Click Import in the top bar to add a local photo folder." : "No photos match this view or search.")))));
            Label(session, 90n, empty_msg, nativeInit<Rectangle>({x: x + 4.0, y: body.y + 42.0, width: width - 8.0, height: 32.0}), 16n, EnteTheme.ClassTextMuted);
        }
    }
    // Minimal footer bar (only shown when there is an active message, guest view, or unlocked Hidden vault)
    let footer = viewport.y + viewport.height - 30.0;
    let guest_ready = Model.view !== "hidden" && Model.view !== "trash" && (Model.picked_count > 0n || (Model.album[0n] !== 0n && Model.matches > 0n));
    if (!Desktop.IsIdleMessage(TextUntilNul(nativeSlice(Model.message)))) {
        Label(session, 6n, TextUntilNul(nativeSlice(Model.message)), nativeInit<Rectangle>({x: x, y: footer + 4.0, width: width - (((Model.view === "hidden" && Model.vault_unlocked) || guest_ready ? 320.0 : 20.0)), height: 20.0}), 12n, EnteTheme.ClassTextMuted);
    }
    if (guest_ready) {
        if (Action(session, 560n, "Guest view", nativeInit<Rectangle>({x: x + width - 118.0, y: footer - 2.0, width: 118.0, height: 28.0}), !Model.loading && Model.editor === "", EnteTheme.ClassFilterChip, Icons.Lock())) {
            Model.BeginGuest();
        }
    }
    if (Model.view === "hidden" && Model.vault_configured && Model.vault_unlocked) {
        if (Action(session, 296n, "Change password", nativeInit<Rectangle>({x: x + width - 278.0, y: footer - 2.0, width: 144.0, height: 28.0}), !Model.loading && Model.editor === "", EnteTheme.ClassFilterChip)) {
            Model.BeginEdit("vault_change", "Change Hidden password", "", "Choose at least 8 characters; changing it locks Hidden on this desktop");
        }
        if (Action(session, 295n, "Lock Hidden", nativeInit<Rectangle>({x: x + width - 126.0, y: footer - 2.0, width: 126.0, height: 28.0}), !Model.loading, EnteTheme.ClassDangerBtn, Icons.Lock())) {
            Model.StopPlayback();
            Model.album[0n] = 0n;
            Model.Apply("vault_lock");
            Model.vault_unlocked = false;
            Model.Wipe(nativeSlice(Model.vault_token));
            Model.selected = -1n;
            Model.CancelEditor();
        }
    } else if (Model.view === "hidden" && !Model.vault_configured) {
        if (Action(session, 294n, "Set password", nativeInit<Rectangle>({x: x + width - 134.0, y: footer - 2.0, width: 134.0, height: 28.0}), !Model.loading && Model.editor === "", EnteTheme.ClassFilterChip, Icons.Lock())) {
            Model.BeginEdit("vault_setup", "Set Hidden password", "", "Optional · choose at least 8 characters to lock Hidden");
        }
    }
    AlbumContextMenu(session, key === Input.KeyEscape);
    return 0n;
}

function Compose(session: Session, viewport: Rectangle): void {
    ComposeScreen(session, viewport);
    Desktop.Publish();
}

export function Frame(frame: App.Frame): void {
    const session: Session = {slot: frame.slot, epoch: frame.epoch};
    Compose(session, frame.viewport);
}

export function main(): s32 {
    return App.Run({title: "Photos", width: 1280n, height: 840n}, Frame);
}
