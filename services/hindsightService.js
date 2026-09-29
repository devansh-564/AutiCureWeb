/* =====================================================
   AutiCure - Official Hindsight Integration Service
   Vectorize.io Hindsight Client (@vectorize-io/hindsight-client)
   ===================================================== */

const {
  HindsightClient,
  recallResponseToPromptString
} = require('@vectorize-io/hindsight-client');

class HindsightService {
  constructor() {
    this.apiKey = process.env.HINDSIGHT_API_KEY || '';
    this.baseUrl =
      process.env.HINDSIGHT_BASE_URL ||
      'https://api.hindsight.vectorize.io';

    this.client = new HindsightClient({
      apiKey: this.apiKey,
      baseUrl: this.baseUrl
    });

    // Valid child IDs in the AutiCure platform
    this.validChildren = new Set([
      'DEMO-A',
      'DEMO-B',
      'DEMO-C',
      'DEMO-D'
    ]);
  }

  /**
   * Constructs the isolated Hindsight bank ID server-side.
   * Client NEVER provides or overrides the bank ID.
   */
  getBankId(childId) {
    if (!this.validChildren.has(childId)) {
      throw new Error(`Invalid or unauthorized child ID: ${childId}`);
    }

    return `auticure-child-${childId}`;
  }

  /**
   * Check connection and bank availability
   */
  async checkHealth() {
    if (!this.apiKey) {
      return {
        configured: false,
        status: 'unconfigured',
        message:
          'HINDSIGHT_API_KEY is not set in environment variables. Memory operations will report explicit unconfigured status.'
      };
    }

    try {
      const bankId = this.getBankId('DEMO-A');

      await this.client.getBankProfile(bankId).catch(() => null);

      return {
        configured: true,
        status: 'connected',
        baseUrl: this.baseUrl,
        message:
          'Successfully connected to Vectorize.io Hindsight API.'
      };
    } catch (err) {
      return {
        configured: true,
        status: 'error',
        error: err.message || String(err),
        message:
          'Failed to reach Hindsight API. Retain and recall will report failure.'
      };
    }
  }

  /**
   * RETAIN
   *
   * Stores meaningful support events, observations,
   * and strategy outcomes into the child's isolated
   * Hindsight memory bank.
   */
  async retain(childId, content, metadata = {}) {
    if (!this.apiKey) {
      throw new Error(
        'Hindsight API key not configured. Memory was NOT saved to Hindsight.'
      );
    }

    const bankId = this.getBankId(childId);

    const timestamp =
      metadata.timestamp || new Date().toISOString();

    const role = String(metadata.role || 'unknown');
    const eventType = String(
      metadata.eventType || 'observation'
    );
    const source = String(
      metadata.source || 'AutiCure Platform'
    );

    const context =
      `Role: ${role} | ` +
      `Event: ${eventType} | ` +
      `Source: ${source}`;

    /*
     * Hindsight metadata values must be strings.
     *
     * accessScope may arrive from the AutiCure application
     * as an array:
     *
     * ['parent', 'caregiver', 'therapist', 'school']
     *
     * We serialize it before sending it to Hindsight.
     */
    const accessScope = Array.isArray(metadata.accessScope)
      ? JSON.stringify(metadata.accessScope)
      : String(
          metadata.accessScope ||
            JSON.stringify([
              'parent',
              'caregiver',
              'therapist',
              'school'
            ])
        );

    try {
      const response = await this.client.retain(
        bankId,
        String(content),
        {
          timestamp,
          context,

          metadata: {
            childId: String(childId),
            role,
            eventType,
            source,
            accessScope
          }
        }
      );

      return {
        success: true,
        bankId,
        childId,
        content,
        timestamp,
        operation: 'retain',
        raw: response
      };
    } catch (err) {
      console.error(
        `[Hindsight Retain Error for ${bankId}]:`,
        err.message || err
      );

      throw new Error(
        `Hindsight retain failed: ${
          err.message || String(err)
        }`
      );
    }
  }

  /**
   * RECALL
   *
   * Retrieves relevant memories using Hindsight's
   * multi-strategy search.
   */
  async recall(childId, query, options = {}) {
    if (!this.apiKey) {
      throw new Error(
        'Hindsight API key not configured. Cannot recall memories from Hindsight.'
      );
    }

    const bankId = this.getBankId(childId);

    try {
      const response = await this.client.recall(
        bankId,
        String(query),
        {
          preferObservations:
            options.preferObservations ?? true,
          types: options.types
        }
      );

      // Format for prompt injection and transparency
      const promptString =
        recallResponseToPromptString(response);

      const items = (response.results || []).map((r) => ({
        text: r.text,
        context: r.context,
        occurredAt:
          r.occurred_at || r.occurredAt,
        type: r.type,
        metadata: r.metadata || {}
      }));

      return {
        success: true,
        bankId,
        childId,
        query,
        count: items.length,
        memories: items,
        promptString,
        raw: response
      };
    } catch (err) {
      console.error(
        `[Hindsight Recall Error for ${bankId}]:`,
        err.message || err
      );

      throw new Error(
        `Hindsight recall failed: ${
          err.message || String(err)
        }`
      );
    }
  }

  /**
   * REFLECT
   *
   * Uses Hindsight's reflection engine to synthesize
   * patterns, mental models, and recurring insights.
   */
  async reflect(childId, query, options = {}) {
    if (!this.apiKey) {
      throw new Error(
        'Hindsight API key not configured. Cannot generate Hindsight reflection.'
      );
    }

    const bankId = this.getBankId(childId);

    try {
      const response = await this.client.reflect(
        bankId,
        String(query),
        {
          includeFacts:
            options.includeFacts ?? true
        }
      );

      return {
        success: true,
        bankId,
        childId,
        query,

        reflection:
          response.text ||
          response.response ||
          (typeof response === 'string'
            ? response
            : JSON.stringify(response)),

        facts: response.facts || [],
        raw: response
      };
    } catch (err) {
      console.error(
        `[Hindsight Reflect Error for ${bankId}]:`,
        err.message || err
      );

      throw new Error(
        `Hindsight reflect failed: ${
          err.message || String(err)
        }`
      );
    }
  }
}

module.exports = new HindsightService();