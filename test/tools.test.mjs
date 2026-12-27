import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { HELP_ARTICLES, listBugReports, resetBugReports } from '../src/store.mjs';
import {
  checkServiceStatus,
  createBugReport,
  lookupTicket,
  searchHelpArticles,
} from '../src/tools.mjs';

describe('search_help_articles', () => {
  it('finds Safari wallet setup articles', () => {
    const result = searchHelpArticles({ query: 'Safari wallet' });
    assert.equal(result.ok, true);
    assert.ok(result.data.count >= 1);
    assert.ok(result.data.articles.some((article) => article.id === 'KB-103'));
  });

  it('filters by category', () => {
    const result = searchHelpArticles({ query: 'CORS Streamable', category: 'mcp' });
    assert.equal(result.ok, true);
    assert.equal(result.data.category, 'mcp');
    assert.ok(result.data.articles.every((article) => article.category === 'mcp'));
    assert.ok(result.data.articles.some((article) => article.id === 'KB-104'));
  });

  it('rejects a missing query and an unknown category', () => {
    assert.equal(searchHelpArticles({}).ok, false);
    assert.equal(searchHelpArticles({ query: 'wallet', category: 'billing' }).ok, false);
  });

  it('keeps a curated knowledge base of 6 to 8 articles', () => {
    assert.ok(HELP_ARTICLES.length >= 6 && HELP_ARTICLES.length <= 8);
  });
});

describe('lookup_ticket', () => {
  it('looks up SUP-1042 with environment and latest update', () => {
    const result = lookupTicket({ ticket_id: 'sup-1042' });
    assert.equal(result.ok, true);
    assert.equal(result.data.tickets[0].id, 'SUP-1042');
    assert.equal(result.data.tickets[0].status, 'open');
    assert.ok(result.data.tickets[0].environment.browser.includes('Safari'));
    assert.ok(result.data.tickets[0].reproduction.length >= 1);
    assert.ok(result.data.tickets[0].latestUpdate.length > 0);
  });

  it('looks up tickets by email', () => {
    const result = lookupTicket({ email: 'Priya.Nair@lumenlabs.io' });
    assert.equal(result.ok, true);
    assert.equal(result.data.tickets[0].id, 'SUP-1044');
  });

  it('requires an id or email and reports misses', () => {
    assert.equal(lookupTicket({}).ok, false);
    assert.equal(lookupTicket({ ticket_id: 'SUP-9999' }).ok, false);
  });
});

describe('check_service_status', () => {
  it('returns every component and the maintenance notice', () => {
    const result = checkServiceStatus();
    assert.equal(result.ok, true);
    assert.equal(result.data.overall, 'maintenance');
    assert.equal(result.data.components.length, 4);
    assert.match(result.data.notice, /maintenance/i);
  });

  it('filters to one component', () => {
    const result = checkServiceStatus({ component: 'MCP Gateway' });
    assert.equal(result.ok, true);
    assert.equal(result.data.components.length, 1);
    assert.equal(result.data.components[0].id, 'mcp-gateway');
    assert.equal(result.data.components[0].status, 'operational');
  });

  it('rejects an unknown component', () => {
    assert.equal(checkServiceStatus({ component: 'billing' }).ok, false);
  });
});

describe('create_bug_report', () => {
  beforeEach(() => {
    resetBugReports();
  });

  it('records a structured report and generates BUG-2001', () => {
    const result = createBugReport({
      title: 'Safari wallet missing after update',
      steps_to_reproduce: 'Update TensorPass, open Safari, ask the chat a question.',
      expected_behavior: 'AI Wallet appears and the chat can connect.',
      actual_behavior: 'The chat says no wallet was found.',
      severity: 'high',
    });

    assert.equal(result.ok, true);
    assert.equal(result.data.id, 'BUG-2001');
    assert.match(result.data.summary, /BUG-2001/);
    assert.equal(listBugReports().length, 1);
    assert.equal(listBugReports()[0].title, 'Safari wallet missing after update');
  });

  it('increments ids and rejects incomplete reports', () => {
    createBugReport({
      title: 'First report',
      steps_to_reproduce: 'Open the page.',
      expected_behavior: 'The chat loads.',
      actual_behavior: 'The chat is blank.',
      severity: 'medium',
    });
    const second = createBugReport({
      title: 'Second report',
      steps_to_reproduce: 'Reload the page.',
      expected_behavior: 'The sidebar refreshes.',
      actual_behavior: 'The sidebar stays empty.',
      severity: 'low',
    });
    assert.equal(second.data.id, 'BUG-2002');
    assert.equal(createBugReport({ title: 'Missing fields' }).ok, false);
    assert.equal(
      createBugReport({
        title: 'Bad severity',
        steps_to_reproduce: 'Open the page.',
        expected_behavior: 'It works.',
        actual_behavior: 'It fails.',
        severity: 'urgent',
      }).ok,
      false,
    );
  });
});
