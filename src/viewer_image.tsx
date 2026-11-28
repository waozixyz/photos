import { Rectangle } from "kryon/geometry";
import { Session } from "kryon/session";
import { Props as ImageProps } from "kryon/image";
import { Image } from "kryon/tsx/image";
import { ViewportImage } from "viewer";

export function ViewerImage(session: Session, key: u64, path: string, alt: string, bounds: Rectangle): void {
    if (path === "" || bounds.width <= 0.0 || bounds.height <= 0.0) {
        return;
    }
    const image: ImageProps = {key: key, asset_path: path, alt_text: alt, bounds: bounds, smooth: true};
    <Image session={session} props={ViewportImage(session, image)}/>;
}
