// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Browser_Control_Spec §2, §5
// Purpose: Low-level CDP transport layer using Playwright as process manager
// Date: 2026-02-24

import { chromium, Browser, CDPSession, Page } from 'playwright-core';
import { createModuleLogger } from '../logger/index.js';

const log = createModuleLogger('cdp-connector');

export interface ConnectorConfig {
  userDataDir: string;
  headless?: boolean;
}

export class CDPConnector {
  private browser: Browser | null = null;
  private pages: Map<string, Page> = new Map();
  private sessions: Map<string, CDPSession> = new Map();

  constructor(private config: ConnectorConfig) {}

  /**
   * Launch a persistent browser context.
   */
  async launch(): Promise<void> {
    if (this.browser) return;

    log.info({ userDataDir: this.config.userDataDir }, 'Launching managed browser instance');
    
    // We use launchPersistentContext to ensure session persistence per profile
    const context = await chromium.launchPersistentContext(this.config.userDataDir, {
      headless: this.config.headless ?? true,
      args: [
        '--remote-debugging-port=9222', // Standard CDP port
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
      ],
    });

    // In Playwright launchPersistentContext, the context 'is' the browser/manager
    // We treat the first page as a starting point
    this.browser = context.browser() as any; // Cast as we manage via context primarily
    
    context.on('page', (page) => {
      const id = Math.random().toString(36).substring(7);
      this.pages.set(id, page);
      log.debug({ id, url: page.url() }, 'New tab detected');
      
      page.on('close', () => {
        this.pages.delete(id);
        this.sessions.delete(id);
        log.debug({ id }, 'Tab closed');
      });
    });

    // Ensure at least one page
    if (context.pages().length === 0) {
      await context.newPage();
    } else {
      context.pages().forEach(p => {
        const id = Math.random().toString(36).substring(7);
        this.pages.set(id, p);
      });
    }
  }

  /**
   * Get a CDP session for a specific page.
   */
  async getSession(pageId: string): Promise<CDPSession> {
    const session = this.sessions.get(pageId);
    if (session) return session;

    const page = this.pages.get(pageId);
    if (!page) throw new Error(`Page not found: ${pageId}`);

    const newSession = await page.context().newCDPSession(page);
    this.sessions.set(pageId, newSession);
    return newSession;
  }

  /**
   * Navigate a page.
   */
  async navigate(pageId: string, url: string): Promise<void> {
    const page = this.pages.get(pageId);
    if (!page) throw new Error(`Page not found: ${pageId}`);
    
    log.info({ pageId, url }, 'Navigating tab');
    await page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  /**
   * Get all active tab IDs.
   */
  listTabs(): string[] {
    return Array.from(this.pages.keys());
  }

  /**
   * Shutdown the browser instance.
   */
  async close(): Promise<void> {
    if (this.browser) {
      log.info('Closing managed browser instance');
      // For persistent context, we close the context
      const pages = Array.from(this.pages.values());
      if (pages.length > 0) {
        await pages[0].context().close();
      }
      this.browser = null;
      this.pages.clear();
      this.sessions.clear();
    }
  }

  /**
   * Internal accessor for direct Page access (protected for engines).
   */
  protected getPage(pageId: string): Page {
    const page = this.pages.get(pageId);
    if (!page) throw new Error(`Page not found: ${pageId}`);
    return page;
  }
}
