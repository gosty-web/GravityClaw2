// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Browser_Control_Spec
// Purpose: Shared types for the managed browser system
// Date: 2026-02-24

export interface BrowserProfile {
  id: string;
  workspaceId: string;
  userDataDir: string;
}

export interface BrowserTab {
  id: string;
  url: string;
  title: string;
}

export interface NodeSnapshot {
  ref: string;
  tag: string;
  role?: string;
  name?: string;
  text?: string;
  attributes?: Record<string, string>;
  children?: NodeSnapshot[];
  bounds?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface BrowserAction {
  type: 'click' | 'type' | 'navigate' | 'scroll';
  ref?: string;
  value?: string;
  url?: string;
  selector?: string; // Fallback only
}

export interface SnapshotResponse {
  url: string;
  title: string;
  tree: NodeSnapshot;
}
