import { MejaUjiTumbuhLive } from "./MejaUjiTumbuhLive";
import { FIGURE_SVG } from "./figure";
import { UI_CSS } from "./ui";

export function MejaUjiTumbuh() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: UI_CSS }} />
      <MejaUjiTumbuhLive>
        <div className="akutani-figure-art" dangerouslySetInnerHTML={{ __html: FIGURE_SVG }} />
      </MejaUjiTumbuhLive>
    </>
  );
}
