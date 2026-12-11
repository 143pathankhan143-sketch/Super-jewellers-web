export type StudioView = "gold" | "setting";
export interface SceneProps {
  emerald?: boolean;
  angle: number;
  visible: boolean;
  mobile: boolean;
  view: StudioView;
  onFailure: () => void;
  onReady: () => void;
}
