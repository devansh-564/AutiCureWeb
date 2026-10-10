/* =====================================================
   AutiCure - Permission & Role Authorization Engine
   Server-side enforcement of stakeholder boundaries & child access
   ===================================================== */

const ROLE_CHILD_AUTHORIZATION = {
  parent: ['DEMO-A'], // Liam R. (single-child focus)
  caregiver: ['DEMO-A', 'DEMO-B'], // Liam R., Ava K. (assigned shifts)
  therapist: ['DEMO-A', 'DEMO-B', 'DEMO-C', 'DEMO-D'], // Full clinical caseload
  school: ['DEMO-A', 'DEMO-B', 'DEMO-C', 'DEMO-D'] // Greenfield Academy Class 3B students
};

const ROLE_DISPLAY_NAMES = {
  parent: 'Parent / Guardian (Saniya R.)',
  caregiver: 'Verified Caregiver (Rekha)',
  therapist: 'Developmental Therapist (Dr. Priya Mehta)',
  school: 'Special Educator (Ms. Ananya Sen)'
};

const ASSESSMENT_ROLE_DISPLAY_NAMES = {
  special_education: 'Special Education Specialist',
  physiotherapist: 'Physiotherapist',
  speech_language: 'Speech and Language Therapist'
};

class PermissionLayer {
  /**
   * Validates whether the role has permission to access the specified child.
   */
  validateAccess(role, childId) {
    if (!role || !ROLE_CHILD_AUTHORIZATION[role]) {
      return {
        authorized: false,
        error: `Invalid or unrecognized stakeholder role: '${role}'.`
      };
    }

    const authorizedChildren = ROLE_CHILD_AUTHORIZATION[role];
    if (!authorizedChildren.includes(childId)) {
      return {
        authorized: false,
        error: `Permission Denied: Stakeholder role '${role}' is not authorized to access child records for '${childId}'. Authorized children: [${authorizedChildren.join(', ')}].`
      };
    }

    return {
      authorized: true,
      role,
      childId,
      roleName: ROLE_DISPLAY_NAMES[role]
    };
  }

  /**
   * Validates demo-caseload access for specialist assessment workflows.
   */
  validateAssessmentAccess(role, childId) {
    if (!ASSESSMENT_ROLE_DISPLAY_NAMES[role]) {
      return {
        authorized: false,
        error: `Invalid or unrecognized assessment role: '${role}'.`
      };
    }

    if (!ROLE_CHILD_AUTHORIZATION.therapist.includes(childId)) {
      return {
        authorized: false,
        error: `Permission Denied: Assessment role '${role}' is not authorized for child '${childId}'.`
      };
    }

    return {
      authorized: true,
      role,
      childId,
      roleName: ASSESSMENT_ROLE_DISPLAY_NAMES[role]
    };
  }

  /**
   * Filters memories returned by Hindsight recall based on the caller's role and memory access scope.
   */
  filterMemoriesForRole(memories, role) {
    if (!Array.isArray(memories)) return [];

    return memories.filter(mem => {
      // If memory has explicit accessScope in metadata
      let scope = mem.metadata?.accessScope || mem.accessScope;
      if (typeof scope === 'string') {
        try {
          scope = JSON.parse(scope);
        } catch (_) {
          scope = scope.split(',').map(s => s.trim().replace(/^["']|["']$/g, ''));
        }
      }
      if (Array.isArray(scope)) {
        return scope.includes(role);
      }
      // Default to allowed if not explicitly restricted
      return true;
    });
  }

  /**
   * Determine default access scope when ingesting events from a role.
   */
  getDefaultAccessScope(role, eventType) {
    switch (role) {
      case 'parent':
        // Parent journals and routine observations are visible to parent, therapist, caregiver
        return ['parent', 'therapist', 'caregiver'];
      case 'caregiver':
        // Caregiver routine notes and de-escalation strategies visible to caregiver, therapist, parent
        return ['caregiver', 'therapist', 'parent'];
      case 'school':
        // School teacher notes visible to school, therapist, parent, caregiver
        return ['school', 'therapist', 'parent', 'caregiver'];
      case 'therapist':
        // Clinical notes: if confidential IEP note, restricted; standard guidance shared
        if (eventType === 'confidential_clinical_evaluation') {
          return ['therapist'];
        }
        return ['therapist', 'parent', 'school', 'caregiver'];
      default:
        return [role, 'therapist'];
    }
  }
}

module.exports = new PermissionLayer();
