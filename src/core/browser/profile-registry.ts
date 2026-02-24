// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Browser_Control_Spec §3, §8
// Purpose: Manages browser profile paths and persistence logic
// Date: 2026-02-24

import path from 'node:path';
import fs from 'node:fs';
import { createModuleLogger } from '../logger/index.js';

const log = createModuleLogger('profile-registry');

export class ProfileRegistry {
  private baseDir: string;

  constructor(dataDir: string = 'data/browser-profiles') {
    this.baseDir = path.resolve(process.cwd(), dataDir);
    this.ensureDirectory(this.baseDir);
  }

  /**
   * Resolve the user data directory for a given workspace.
   */
  getProfilePath(workspaceId: string): string {
    const profileDir = path.join(this.baseDir, `gravity-user-${workspaceId}`);
    this.ensureDirectory(profileDir);
    return profileDir;
  }

  /**
   * List all currently registered profiles.
   */
  listProfiles(): string[] {
    try {
      return fs.readdirSync(this.baseDir)
        .filter(entry => entry.startsWith('gravity-user-'));
    } catch (err) {
      log.error({ err }, 'Failed to list profiles');
      return [];
    }
  }

  private ensureDirectory(dir: string): void {
    if (!fs.existsSync(dir)) {
      log.info({ dir }, 'Creating profile directory');
      fs.mkdirSync(dir, { recursive: true });
    }
  }
}
