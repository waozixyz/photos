// Portable Photos entry and complete screen composition. The host owns the library.
import * as M from "photos_model";
import * as Protocol from "apps/node_types";
import * as AppContext from "kryon/app_context";
import { Rectangle } from "kryon/geometry";
import { TextAlign } from "kryon/text_align";
import { ButtonTone, ButtonEmphasis } from "kryon/control_props";
import { SemanticKind } from "kryon/semantic";
import * as NativeText from "kryon/text";
import { ImageFit } from "kryon/image";
import { ScrollResult } from "kryon/scroll";
import { Text } from "kryon/tsx/text";
import { Button } from "kryon/tsx/button";
import { Image } from "kryon/tsx/image";
import { Box } from "kryon/tsx/box";
import { Press } from "kryon/tsx/press";
import { Scroll } from "kryon/tsx/scroll";
import * as CompressionIcon from "mingcute/mingcute_regular_tool";

const ICON_ADD: string = "S1.8rr:M12 5V19M5 12H19";
const ICON_BACK: string = "S1.8rr:M15 5L8 12L15 19";
const ICON_ALL: string = "S1.6rr:M5 5H10V10H5ZM14 5H19V10H14ZM5 14H10V19H5ZM14 14H19V19H14Z";
const ICON_NEXT: string = "S1.8rr:M9 5L16 12L9 19";
const ICON_TRASH: string = "S1.6rr:M3 6H21M9 6V3H15V6M5 6L6 21H18L19 6M10 10V17M14 10V17";
const ICON_RESTORE: string = "S1.6rr:M5 9C6.5 5.5 9 4 12 4C16.5 4 20 7.5 20 12C20 16.5 16.5 20 12 20C8.5 20 5.8 17.8 4.6 15M5 4V9H10";

function Scale(pixels: s32): s32 { return s32(float32(pixels) * M.frame.scale); }
function Bounds(x: s32, y: s32, width: s32, height: s32): Rectangle {
    return {x: float32(x), y: float32(y), width: float32(width), height: float32(height)};
}
function ColumnWidth(): s32 {
    const width = M.frame.width - Scale(s32(12)) * s32(2);
    const limit = Scale(s32(1200));
    return width > limit ? limit : width;
}
function ColumnLeft(): s32 { return (M.frame.width - ColumnWidth()) / s32(2); }

function Line(key: u64, x: s32, y: s32, width: s32, height: s32, text: string, center: boolean): void {
    <Text session={M.frame.session} props={{key: key, bounds: Bounds(x, y, width, height), text: text,
        size: M.frame.font, wrap: NativeText.Wrap.TextWrapAuto,
        align: center ? TextAlign.TextAlignCenter : TextAlign.TextAlignStart,
        vertical_align: TextAlign.TextAlignCenter}}/>;
}
function Label(key: u64, x: s32, y: s32, width: s32, height: s32, text: string): void {
    <Text session={M.frame.session} props={{key: key, bounds: Bounds(x, y, width, height), text: text,
        size: M.frame.font, wrap: NativeText.Wrap.TextWrapEllipsis,
        align: TextAlign.TextAlignStart, vertical_align: TextAlign.TextAlignCenter}}/>;
}
function ChoiceButton(id: s32, x: s32, y: s32, width: s32, height: s32, label: string, chosen: boolean): boolean {
    return Button({session: M.frame.session, props: {id: id, bounds: Bounds(x, y, width, height),
        label: label, selected: chosen, fit_content: true,
        tone: chosen ? ButtonTone.ButtonToneAccent : ButtonTone.ButtonToneNeutral,
        emphasis: ButtonEmphasis.ButtonEmphasisSoft}});
}
function IconButton(id: s32, x: s32, y: s32, size: s32, label: string, icon: string, disabled: boolean): boolean {
    return Button({session: M.frame.session, props: {id: id, bounds: Bounds(x, y, size, size),
        label: label, icon_shape: icon, icon_only: true, disabled: disabled,
        emphasis: ButtonEmphasis.ButtonEmphasisGhost}});
}

function TopBar(top: s32): s32 {
    const left = ColumnLeft();
    const width = ColumnWidth();
    const gap = Scale(s32(8));
    const height = Scale(s32(40));
    const compression = AppContext.AppSupports("media.compression.open");
    const contentWidth = width - (compression ? height + gap : s32(0));
    let addWidth = Scale(s32(148));
    if (addWidth > contentWidth / s32(3)) { addWidth = contentWidth / s32(3); }
    let tabWidth = (contentWidth - addWidth - gap * s32(2)) / s32(2);
    if (tabWidth > Scale(s32(120))) { tabWidth = Scale(s32(120)); }
    if (ChoiceButton(s32(7001), left, top, tabWidth, height, M.AppLocaleHost("photos_tab_library"), !M.trash)) {
        M.SelectTrash(false);
    }
    if (ChoiceButton(s32(7002), left + tabWidth + gap, top, tabWidth, height, M.AppLocaleHost("photos_tab_trash"), M.trash)) {
        M.SelectTrash(true);
    }
    if (Button({session: M.frame.session, props: {id: s32(7003),
        bounds: Bounds(left + contentWidth - addWidth, top, addWidth, height),
        label: M.AppLocaleHost(M.status.picking ? "photos_adding" : "photos_add"), icon_shape: ICON_ADD,
        disabled: M.status.picking, fit_content: true, tone: ButtonTone.ButtonToneAccent,
        emphasis: ButtonEmphasis.ButtonEmphasisFilled}})) { M.MediaPickHost(); }
    if (compression && Button({session: M.frame.session, props: {id: s32(7004),
        bounds: Bounds(left + width - height, top, height, height),
        label: M.AppLocaleHost("media_compression_title"), icon_only: true, icon_shape: CompressionIcon.Shape,
        tone: ButtonTone.ButtonToneNeutral, emphasis: ButtonEmphasis.ButtonEmphasisGhost}})) {
        AppContext.AppService("media.compression.open", "");
    }
    return top + height + Scale(s32(8));
}

function Tile(index: s32, x: s32, y: s32, size: s32): void {
    const entry = M.MediaItemHost(index);
    <Box session={M.frame.session} props={{key: u64(s32(300000) + index), bounds: Bounds(x, y, size, size),
        fill: M.frame.dark ? {r: u8(38), g: u8(52), b: u8(49), a: u8(255)} : {r: u8(221), g: u8(233), b: u8(229), a: u8(255)},
        radius: float32(Scale(s32(4)))}}/>;
    const path = M.MediaAssetHost(entry.hash, false);
    if (path.count > s64(0)) {
        <Image session={M.frame.session} props={{key: u64(s32(400000) + index), asset_path: path,
            alt_text: entry.name, bounds: Bounds(x, y, size, size), fit: ImageFit.ImageFitCover, smooth: true}}/>;
    }
    const press = Press({session: M.frame.session, props: {key: u64(s32(500000) + index), id: s32(500000) + index,
        bounds: Bounds(x, y, size, size), label: entry.name, now: M.frame.now}});
    if (press.clicked) { M.OpenPhoto(index); }
}

function GalleryContent(scroll: ScrollResult, columns: s32, tile: s32, gap: s32, heading: s32, note: s32): void {
    const x = s32(scroll.content.x);
    let y = s32(scroll.content.y);
    const inner = s32(scroll.content.width);
    const visibleTop = s32(scroll.viewport.y);
    const visibleBottom = visibleTop + s32(scroll.viewport.height);
    if (M.trash) {
        Line(u64(7021), x, y, inner, note, M.AppLocaleHost("photos_trash_note"), false);
        y += note;
    }
    let section = s32(0);
    while (section < M.section_count && y < visibleBottom) {
        const first = M.section_first[section];
        const size = M.SectionSize(section);
        const rows = (size + columns - s32(1)) / columns;
        const height = heading + rows * (tile + gap);
        if (y + height >= visibleTop) {
            if (y + heading >= visibleTop) {
                <Text session={M.frame.session} props={{key: u64(s32(200000) + section),
                    bounds: Bounds(x, y, inner, heading), text: M.DayHeading(M.row_day[first]), size: M.frame.font,
                    wrap: NativeText.Wrap.TextWrapEllipsis, semantic_kind: SemanticKind.SemanticHeading,
                    heading_level: s32(2), vertical_align: TextAlign.TextAlignCenter}}/>;
            }
            let row = s32(0);
            while (row < rows) {
                const rowY = y + heading + row * (tile + gap);
                if (rowY + tile >= visibleTop && rowY <= visibleBottom) {
                    let column = s32(0);
                    while (column < columns && row * columns + column < size) {
                        Tile(first + row * columns + column, x + column * (tile + gap), rowY, tile);
                        column += s32(1);
                    }
                }
                row += s32(1);
            }
        }
        y += height;
        section += s32(1);
    }
}

function GalleryView(top: s32): void {
    const left = ColumnLeft();
    const width = ColumnWidth();
    const text = M.NoticeText();
    if (text.count > s64(0)) {
        Line(u64(7010), left, top, width, Scale(s32(32)), text, false);
        top += Scale(s32(36));
    }
    if (M.row_count === s32(0)) {
        Line(u64(7011), left, top + Scale(s32(16)), width, Scale(s32(96)),
            M.AppLocaleHost(M.trash ? "photos_trash_empty" : "photos_empty"), true);
        return;
    }
    const gap = Scale(s32(4));
    let columns = width / Scale(s32(116));
    if (columns < s32(3)) { columns = s32(3); }
    if (columns > s32(10)) { columns = s32(10); }
    const tile = (width - gap * (columns - s32(1))) / columns;
    const heading = Scale(s32(44));
    const note = M.trash ? Scale(s32(52)) : s32(0);
    let content = note;
    let section = s32(0);
    while (section < M.section_count) {
        const rows = (M.SectionSize(section) + columns - s32(1)) / columns;
        content += heading + rows * (tile + gap);
        section += s32(1);
    }
    const scroll = Scroll({session: M.frame.session, props: {key: u64(7020),
        bounds: Bounds(left, top, width, M.frame.height - M.frame.bottom - top - Scale(s32(4))),
        content_height: content, scroll_offset: M.trash ? M.trash_scroll : M.library_scroll},
        children: (view: ScrollResult): void => { GalleryContent(view, columns, tile, gap, heading, note); }});
    M.SaveScroll(scroll.scroll_offset);
}

function PhotoView(top: s32): void {
    const entry = M.MediaItemHost(M.open_index);
    const left = ColumnLeft();
    const width = ColumnWidth();
    const button = Scale(s32(44));
    const gap = Scale(s32(8));
    if (IconButton(s32(7101), left, top, button, M.AppLocaleHost("photos_all"), ICON_ALL, false)) {
        M.PhotosBack(); return;
    }
    Label(u64(7102), left + button + gap, top, width - button - gap, Scale(s32(24)), entry.name);
    Label(u64(7103), left + button + gap, top + Scale(s32(22)), width - button - gap, Scale(s32(22)), M.TakenText(entry));
    const imageTop = top + button + gap;
    const controls = Scale(s32(52));
    let imageHeight = M.frame.height - M.frame.bottom - imageTop - controls - gap;
    if (imageHeight < Scale(s32(80))) { imageHeight = Scale(s32(80)); }
    const path = M.MediaAssetHost(entry.hash, true);
    if (path.count === s64(0)) {
        Line(u64(7104), left, imageTop, width, imageHeight, M.AppLocaleHost("photos_not_here"), true);
    } else {
        <Image session={M.frame.session} props={{key: u64(7105), asset_path: path, alt_text: entry.name,
            bounds: Bounds(left, imageTop, width, imageHeight), fit: ImageFit.ImageFitContain, smooth: true}}/>;
    }
    const y = imageTop + imageHeight + gap;
    const text = M.NoticeText();
    if (text.count > s64(0)) { Line(u64(7107), left, y - Scale(s32(36)), width, Scale(s32(32)), text, true); }
    if (IconButton(s32(7110), left, y, button, M.AppLocaleHost("photos_previous"), ICON_BACK, M.open_index <= s32(0))) {
        M.OpenPhoto(M.open_index - s32(1));
    }
    if (IconButton(s32(7111), left + width - button, y, button, M.AppLocaleHost("photos_next"), ICON_NEXT,
        M.open_index >= M.row_count - s32(1))) { M.OpenPhoto(M.open_index + s32(1)); }
    let actionWidth = Scale(s32(180));
    if (actionWidth > width - (button + gap) * s32(2)) { actionWidth = width - (button + gap) * s32(2); }
    if (Button({session: M.frame.session, props: {id: s32(7112),
        bounds: Bounds(left + (width - actionWidth) / s32(2), y, actionWidth, button),
        label: M.AppLocaleHost(entry.trashed ? "photos_restore" : "photos_move_to_trash"),
        icon_shape: entry.trashed ? ICON_RESTORE : ICON_TRASH, fit_content: true,
        emphasis: ButtonEmphasis.ButtonEmphasisSoft}})) { M.ToggleTrash(entry); }
}

function PhotosView(message: Protocol.AppMessage): Protocol.AppMessage {
    M.BeginView(message);
    const top = Scale(s32(12));
    if (M.view === M.PHOTOS_VIEW_PHOTO) { PhotoView(top); }
    else { GalleryView(TopBar(top)); }
    return M.Finish();
}

export function main(): s32 {
    let message = M.ReadAppHost();
    if (message.abi !== Protocol.MODULE_ABI) { return s32(-1); }
    if (message.action === Protocol.MODULE_IDENTIFY) { return Protocol.MODULE_NODE_APP; }
    message.succeeded = true;
    if (message.action === Protocol.APP_BACK) { message.succeeded = M.PhotosBack(); }
    else if (message.action === Protocol.APP_FRAME) { message = PhotosView(message); }
    else if (message.action !== Protocol.APP_ROUTE) { message.succeeded = false; }
    M.WriteAppHost(message);
    return s32(0);
}
