(() => {
  const MILESTONES = [
    ['respondingToName', 'Responding to their name'],
    ['smiling', 'Smiling'],
    ['holdingHead', 'Holding their head'],
    ['sitting', 'Sitting'],
    ['standing', 'Standing'],
    ['walking', 'Walking'],
    ['firstWords', 'Using first words'],
    ['phrases', 'Using phrases'],
    ['eating', 'Eating'],
    ['drinking', 'Drinking'],
    ['toileting', 'Toileting']
  ];

  const ASSESSMENTS = {
    '/assessments/special-education': {
      title: 'Special Education / Intellectual Disability Assessment',
      role: 'special_education',
      sections: [
        ['general_information', 'General information'],
        ['presenting_complaints', 'Presenting complaints'],
        ['family_history', 'Family history'],
        ['prenatal_history', 'Prenatal history'],
        ['natal_neonatal_history', 'Natal and neonatal history'],
        ['postnatal_history', 'Postnatal history'],
        ['feeding_history', 'Feeding history'],
        ['development_history', 'Development history'],
        ['school_history', 'School history'],
        ['occupational_history', 'Occupational history'],
        ['behaviour_problems', 'Behaviour problems'],
        ['sensory_function', 'Sensory function'],
        ['motor_function', 'Motor function'],
        ['self_help_skills', 'Self-help skills'],
        ['cognitive_skills', 'Cognitive skills'],
        ['functional_academics', 'Functional academics'],
        ['concept_formation', 'Concept formation'],
        ['socialization', 'Socialization'],
        ['prevocational_domestic_skills', 'Prevocational and domestic skills'],
        ['interests_abilities', 'Interests and abilities'],
        ['recommendations', 'Recommendations']
      ]
    },
    '/assessments/physiotherapy': {
      title: 'Physiotherapy Assessment',
      role: 'physiotherapist',
      sections: [
        ['general_information', 'General information'],
        ['presenting_complaints', 'Presenting complaints'],
        ['prenatal_natal_postnatal_history', 'Prenatal, natal, and postnatal history'],
        ['developmental_reflexes', 'Developmental reflexes'],
        ['functional_activities', 'Functional activities'],
        ['muscle_tone', 'Muscle tone'],
        ['muscle_power', 'Muscle power'],
        ['nutritional_status_muscles', 'Nutritional status of muscles'],
        ['involuntary_movements', 'Involuntary movements'],
        ['reflexes', 'Reflexes'],
        ['tightness_deformity_contractures', 'Tightness, deformity, and contractures'],
        ['joint_range_motion', 'Joint range of motion'],
        ['posture', 'Posture'],
        ['gait', 'Gait'],
        ['provisional_diagnosis', 'Provisional diagnosis'],
        ['treatment_recommendations', 'Treatment and recommendations']
      ]
    },
    '/assessments/speech-language': {
      title: 'Speech and Language Therapy Assessment',
      role: 'speech_language',
      sections: [
        ['general_information', 'General information'],
        ['presenting_complaints', 'Presenting complaints'],
        ['prenatal_natal_postnatal_history', 'Prenatal, natal, and postnatal history'],
        ['speech_mechanism', 'Speech mechanism'],
        ['hearing', 'Hearing'],
        ['developmental_milestones', 'Developmental milestones'],
        ['pre_word_development', 'Pre-word development'],
        ['speech_aspects', 'Speech aspects'],
        ['fluency_aspects', 'Fluency aspects'],
        ['phonological_aspects', 'Phonological aspects'],
        ['language_input_aspects', 'Language input aspects'],
        ['language_aspects', 'Language aspects'],
        ['language_structures', 'Language structures'],
        ['usage_language', 'Usage of language'],
        ['play_development_stages', 'Play development stages'],
        ['social_skills_behavioural_problems', 'Social skills and behavioural problems'],
        ['clinical_impression', 'Clinical impression'],
        ['speech_language_intervention_programme', 'Speech and language intervention programme']
      ]
    }
  };

  const params = new URLSearchParams(window.location.search);
  const childId = params.get('childId') || '';
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/child-details';
  const parentWorkflow = document.getElementById('parentWorkflow');
  const specialistWorkflow = document.getElementById('specialistWorkflow');
  const status = document.getElementById('childDetailsStatus');
  const parentForm = document.getElementById('parentChildForm');
  const assessment = ASSESSMENTS[pathname];
  const iepAssessment = window.AuticureNIEPIDAssessment;
  const drafts = new Map();
  let activeStep = 0;
  const stepCount = 6;
  let currentEvaluation = null;
  let evaluatedAt = '';

  function showStatus(message) {
    status.textContent = message;
    status.hidden = false;
    status.scrollIntoView({ block: 'nearest' });
  }

  function renderMilestones() {
    const root = document.getElementById('parentMilestones');
    const answerOptions = [
      ['', 'Choose an answer'],
      ['yes', 'Yes'],
      ['no', 'No'],
      ['unknown', 'Unknown'],
      ['prefer_not', 'Prefer not to answer']
    ];
    root.innerHTML = MILESTONES.map(([name, label]) => `
      <div class="form-group child-milestone">
        <label for="milestone-${name}">${label}</label>
        <select id="milestone-${name}" name="milestones.${name}">
          ${answerOptions.map(([value, text]) => `<option value="${value}">${text}</option>`).join('')}
        </select>
      </div>
    `).join('');
  }

  function renderAssessment() {
    const milestoneAges = {
      m_voice: '1–4 Months',
      m_motor: '9–18 Months',
      m_speech: '16–30 Months',
      m_selfhelp: '2–4 Years'
    };
    const scoreControl = field => `
      <select id="${field.id}" name="niepidScores.${field.id}" data-niepid-score required aria-label="${field.label}">
        <option value="">Select score</option>
        ${field.options.map(value => `<option value="${value}">Score ${value}</option>`).join('')}
      </select>
    `;
    const scoringSection = assessment.role === 'special_education' && iepAssessment
      ? `
        <section class="child-assessment-section iep-scoring-section" aria-labelledby="niepidScoringHeading">
          <h3 id="niepidScoringHeading">1. Candidate Information</h3>
          <div class="iep-candidate-fields">
            <div class="form-group">
              <label for="iepCandidateName">Child Name</label>
              <input id="iepCandidateName" name="candidateChildName" type="text" maxlength="120" autocomplete="off" />
            </div>
            <div class="form-group">
              <label for="iepCandidateAge">Age (Years / DOB)</label>
              <input id="iepCandidateAge" name="candidateAge" type="text" maxlength="40" autocomplete="off" placeholder="Age or date of birth" />
            </div>
            <div class="form-group">
              <label for="iepCandidateSex">Sex</label>
              <select id="iepCandidateSex" name="candidateSex">
                <option value="">Select</option>
                <option>Female</option>
                <option>Male</option>
                <option>Another term</option>
                <option>Unknown</option>
                <option>Prefer not to answer</option>
              </select>
            </div>
            <div class="form-group">
              <label for="iepPresentingComplaints">Presenting Complaints</label>
              <input id="iepPresentingComplaints" name="presentingComplaints" type="text" maxlength="500" autocomplete="off" />
            </div>
          </div>
          <section class="iep-source-section" aria-labelledby="milestoneHeading">
            <h3 id="milestoneHeading">2. Developmental Milestone Status</h3>
            <p class="iep-score-source-note">Prototype score choices use the available source values only; original descriptive response wording was not present in the assessment logic.</p>
            <div class="iep-assessment-table-wrap">
              <table class="iep-assessment-table">
                <thead><tr><th>Milestone Area</th><th>Standard Age</th><th>Status</th></tr></thead>
                <tbody>
                  ${iepAssessment.FIELDS.filter(field => field.group === 'milestones').map(field => `
                    <tr><th scope="row">${field.label}</th><td>${milestoneAges[field.id]}</td><td>${scoreControl(field)}</td></tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </section>
          <section class="iep-source-section" aria-labelledby="adaptiveHeading">
            <h3 id="adaptiveHeading">3. Adaptive Skills &amp; Concept Formation</h3>
            <div class="iep-assessment-table-wrap">
              <table class="iep-assessment-table">
                <thead><tr><th>Adaptive Domain</th><th>Assessment Finding</th></tr></thead>
                <tbody>
                  ${iepAssessment.FIELDS.filter(field => field.group === 'adaptive').map(field => `
                    <tr><th scope="row">${field.label}</th><td>${scoreControl(field)}</td></tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </section>
          <section class="iep-source-section" aria-labelledby="reflexHeading">
            <h3 id="reflexHeading">4. Physiotherapy / Reflex Assessment</h3>
            <div class="iep-assessment-table-wrap">
              <table class="iep-assessment-table">
                <thead><tr><th>Reflex Assessment</th><th>Finding</th></tr></thead>
                <tbody>
                  ${iepAssessment.FIELDS.filter(field => field.group === 'reflexes').map(field => `
                    <tr><th scope="row">${field.label}</th><td>${scoreControl(field)}</td></tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </section>
          <p class="clinical-report-disclaimer">Prototype decision-support output only. It is not a validated clinical instrument, diagnosis, or official NIEPID result. A qualified professional must review all findings and goals.</p>
          <p id="niepidScoringError" class="child-details-status" role="alert" aria-live="assertive" hidden></p>
          <div class="child-details-actions">
            <button class="join-submit-btn" id="evaluateIepAssessment" type="button">Evaluate Assessment</button>
          </div>
        </section>
      `
      : '';
    const additionalSections = assessment.sections.map(([id, label]) => `
      <section class="child-assessment-section">
        <h3>${label}</h3>
        <div class="form-group">
          <label for="assessment-${id}">${label} notes (optional)</label>
          <textarea id="assessment-${id}" name="responses.${id}" rows="3" maxlength="2000"></textarea>
        </div>
      </section>
    `).join('');
    document.getElementById('specialistWorkflowHeading').innerHTML = assessment.role === 'special_education'
      ? '<span>CLINICAL INTAKE &amp; ADAPTIVE SCORING</span><small>FORMAT: SPECIAL EDUCATION &amp; THERAPY (ID)</small>'
      : assessment.title;
    document.getElementById('specialistAssessmentSections').innerHTML = assessment.role === 'special_education'
      ? `${scoringSection}<details class="iep-additional-notes"><summary>Additional specialist assessment notes</summary><div class="iep-additional-notes-content">${additionalSections}</div></details>`
      : additionalSections;
  }

  function setParentStep(nextStep) {
    activeStep = Math.max(0, Math.min(stepCount - 1, nextStep));
    document.querySelectorAll('#parentChildForm [data-step]').forEach(section => {
      const visible = Number(section.dataset.step) === activeStep;
      section.hidden = !visible;
      section.setAttribute('aria-hidden', String(!visible));
      section.querySelectorAll('input, select, textarea').forEach(input => {
        if (input.dataset.requirementInitialized !== 'true') {
          input.dataset.requiredAtStep = String(input.required);
          input.dataset.requirementInitialized = 'true';
        }
        input.required = visible && input.dataset.requiredAtStep === 'true';
      });
    });
    document.querySelectorAll('[data-progress]').forEach(item => {
      item.classList.toggle('active', Number(item.dataset.progress) === activeStep);
      if (Number(item.dataset.progress) === activeStep) {
        item.setAttribute('aria-current', 'step');
      } else {
        item.removeAttribute('aria-current');
      }
    });
    document.getElementById('parentPrevious').hidden = activeStep === 0;
    document.getElementById('parentNext').hidden = activeStep === stepCount - 1;
    document.getElementById('parentSubmit').hidden = activeStep !== stepCount - 1;
    parentForm.querySelector(`[data-step="${activeStep}"]`).scrollIntoView({ block: 'start' });
    document.getElementById('parentWorkflowHeading').focus?.();
  }

  function captureDraft(form) {
    const fields = {};
    for (const [name, value] of new FormData(form).entries()) {
      fields[name] = value;
    }
    form.querySelectorAll('input[type="checkbox"]').forEach(input => {
      fields[input.name] = input.checked;
    });
    drafts.set(pathname, fields);
  }

  function appendReportSection(report, heading, rows) {
    const section = document.createElement('section');
    const title = document.createElement('h2');
    title.textContent = heading;
    section.appendChild(title);

    if (!rows.length) {
      const empty = document.createElement('p');
      empty.textContent = 'No information provided.';
      section.appendChild(empty);
    } else {
      const list = document.createElement('dl');
      rows.forEach(([label, value]) => {
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        term.textContent = label;
        detail.textContent = value;
        list.append(term, detail);
      });
      section.appendChild(list);
    }
    report.appendChild(section);
  }

  function currentFormValues(form) {
    return Array.from(form.querySelectorAll('input[name], select[name], textarea[name]'))
      .filter(input => input.name !== 'childId' && input.name !== 'consent' && !input.disabled)
      .map(input => {
        if (input.type === 'checkbox') {
          return input.checked ? [input.labels?.[0]?.textContent.trim() || input.name, 'Yes'] : null;
        }
        if (input.name.startsWith('milestones.')) {
          if (!input.value) return null;
          const selected = input.selectedOptions?.[0]?.textContent || input.value;
          return [input.labels?.[0]?.textContent.trim() || input.name, selected];
        }
        if (!input.value.trim()) return null;
        const label = form.querySelector(`label[for="${CSS.escape(input.id)}"]`)?.textContent.trim() ||
          input.getAttribute('aria-label') ||
          input.name;
        return [label, input.value.trim()];
      })
      .filter(Boolean);
  }

  function readNIEPIDScores(form) {
    const rawScores = {};
    for (const field of iepAssessment.FIELDS) {
      const input = form.elements.namedItem(`niepidScores.${field.id}`);
      if (!input) {
        return { valid: false, error: `Assessment field ${field.id} is missing.` };
      }
      rawScores[field.id] = input.value;
    }
    return iepAssessment.evaluate(rawScores);
  }

  function renderEvaluationResult() {
    const score = document.getElementById('summaryCompositeScore');
    const tier = document.getElementById('summaryInterventionTier');
    const headingTier = document.getElementById('summarySpecialInterventionTier');
    const careScale = document.getElementById('summaryImmediateCareScale');
    const goalList = document.getElementById('summaryTargetedGoals');
    tier.classList.remove('tier-mild', 'tier-moderate', 'tier-severe');
    headingTier.classList.remove('tier-mild', 'tier-moderate', 'tier-severe');
    goalList.replaceChildren();

    if (!currentEvaluation) {
      score.textContent = 'Complete all 10 scoring fields and evaluate the assessment.';
      tier.textContent = 'Evaluation required';
      careScale.textContent = 'No prototype care tier has been calculated.';
      const item = document.createElement('li');
      item.textContent = 'No goals generated until all scoring values are valid and evaluated.';
      goalList.appendChild(item);
      headingTier.textContent = tier.textContent;
      return;
    }

    score.textContent = `${currentEvaluation.compositeScore} / ${currentEvaluation.maximumScore}`;
    tier.textContent = currentEvaluation.tier.label;
    tier.classList.add(`tier-${currentEvaluation.tier.key}`);
    careScale.textContent = currentEvaluation.tier.careScale;
    currentEvaluation.goals.forEach(goal => {
      const item = document.createElement('li');
      const tag = document.createElement('strong');
      tag.textContent = `${goal.tag}: `;
      item.append(tag, document.createTextNode(goal.description));
      goalList.appendChild(item);
    });
    headingTier.textContent = tier.textContent;
    headingTier.classList.add(`tier-${currentEvaluation.tier.key}`);
  }

  function evaluateIepAssessment(form) {
    if (assessment?.role !== 'special_education' || !iepAssessment) return true;
    const result = readNIEPIDScores(form);
    const error = document.getElementById('niepidScoringError');
    if (!result.valid) {
      currentEvaluation = null;
      evaluatedAt = '';
      error.textContent = result.error;
      error.hidden = false;
      renderEvaluationResult();
      return false;
    }
    currentEvaluation = result;
    evaluatedAt = new Date().toISOString();
    error.textContent = '';
    error.hidden = true;
    renderEvaluationResult();
    renderIepSummary(form, assessment.role);
    return true;
  }

  function renderIepSummary(form, reportType) {
    const fieldValues = currentFormValues(form);
    const candidateName = form.elements.namedItem('candidateChildName')?.value.trim() || '';
    const childAge = form.elements.namedItem('candidateAge')?.value.trim() ||
      (reportType === 'parent' ? parentForm.elements.namedItem('childDateOfBirthOrAge')?.value.trim() : '') || '';
    const sourceLabel = reportType === 'parent'
      ? 'Source: parent-reported information. This is not a professional assessment.'
      : `Source: current ${assessment.title} entries only. This project cannot verify specialist identity.`;
    const enteredRecommendations = reportType === 'parent'
      ? []
      : fieldValues.filter(([label]) => /recommendation|treatment|intervention programme/i.test(label));
    let recommendationValues = enteredRecommendations.map(([label, value]) => [`Specialist-entered ${label}`, value]);
    if (reportType === 'special_education') {
      const categorizedRecommendations = { Clinic: [], School: [], Home: [] };
      recommendationValues = [];
      enteredRecommendations.forEach(([label, value]) => {
        const lines = value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
        let categorized = false;
        lines.forEach(line => {
          const match = line.match(/^(Clinic|School|Home)\s*:\s*(.+)$/i);
          if (match) {
            const category = match[1][0].toUpperCase() + match[1].slice(1).toLowerCase();
            categorizedRecommendations[category].push(match[2].trim());
            categorized = true;
          }
        });
        if (!categorized) recommendationValues.push([`Specialist-entered ${label}`, value]);
      });
      Object.entries(categorizedRecommendations).forEach(([category, entries]) => {
        recommendationValues.push([
          category,
          entries.length ? entries.join(' ') : `No ${category.toLowerCase()} prescription entered.`
        ]);
      });
    }
    const currentFindings = fieldValues.filter(([label]) =>
      !/patient \/ child name|parent or guardian name|date of birth|age|consent/i.test(label)
    );
    const findingsList = document.getElementById('summaryCurrentFindings');
    const recommendationsList = document.getElementById('summaryRecommendations');
    const renderList = (list, values, emptyMessage) => {
      list.replaceChildren();
      const rows = values.length ? values : [[emptyMessage, '']];
      rows.forEach(([label, value]) => {
        const item = document.createElement('li');
        item.textContent = value ? `${label}: ${value}` : label;
        list.appendChild(item);
      });
    };

    const displayedName = candidateName || 'No authorized child profile or candidate name is available.';
    const displayedAge = childAge || 'Not provided';
    document.getElementById('summaryChildName').textContent = displayedName;
    document.getElementById('summaryChildAge').textContent = displayedAge;
    document.getElementById('summarySpecialChildName').textContent = displayedName;
    document.getElementById('summarySpecialChildAge').textContent = displayedAge;
    const formattedAssessmentDate = evaluatedAt
      ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(evaluatedAt))
      : new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(new Date());
    document.getElementById('summaryAssessmentDate').textContent = formattedAssessmentDate;
    document.getElementById('summarySpecialAssessmentDate').textContent = formattedAssessmentDate;
    document.getElementById('summaryRecordReference').textContent = childId
      ? `${childId}${/^DEMO-[A-D]$/.test(childId) ? ' (synthetic demo record)' : ''}`
      : 'Not provided';
    renderEvaluationResult();
    document.getElementById('summarySourceLabel').textContent = sourceLabel;
    document.getElementById('summaryPrescriptionNote').textContent = reportType === 'parent'
      ? 'No professional prescriptions are available in the parent-reported workflow.'
      : reportType === 'special_education'
        ? 'Only recommendations entered in this specialist form are shown; no other stakeholder records are loaded or combined.'
        : 'These are entries from the current specialist form only; no other stakeholder records are loaded or combined.';
    renderList(
      findingsList,
      currentFindings.map(([label, value]) => [label, value]),
      'No current answers or findings entered.'
    );
    renderList(
      recommendationsList,
      recommendationValues,
      'No recommendations entered in this workflow.'
    );
  }

  function buildClinicalReport(form, reportType) {
    const report = document.getElementById('clinicalReport');
    const fieldValues = currentFormValues(form);
    const heading = document.createElement('h1');
    heading.textContent = 'AutiCure Clinical Report';
    const disclaimer = document.createElement('p');
    disclaimer.className = 'clinical-report-disclaimer';
    disclaimer.textContent = `Prototype decision-support summary — not a diagnosis, validated clinical instrument, or official NIEPID result. ${reportType === 'parent' ? 'Parent-reported information is not a professional assessment.' : 'Professional findings require review by the responsible qualified specialist.'}`;
    const date = document.createElement('p');
    date.textContent = `Assessment date: ${new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(evaluatedAt || Date.now()))}`;

    report.replaceChildren(heading, disclaimer, date);
    const identityRows = fieldValues.filter(([label]) =>
      /date of birth|age|sex|parent or guardian name|presenting complaints/i.test(label)
    );
    const childName = form.elements.namedItem('candidateChildName')?.value.trim();
    identityRows.unshift(['Patient / child name', childName || 'No authorized child profile or candidate name is available.']);
    identityRows.unshift([
      'Child record reference',
      childId
        ? `${childId}${/^DEMO-[A-D]$/.test(childId) ? ' (synthetic demo record)' : ''}`
        : 'Not provided'
    ]);
    appendReportSection(report, 'Candidate Information', identityRows);

    const milestones = fieldValues.filter(([label]) =>
      /responds to name \/ voice|stands \/ walks well|2[–-]3 word sentences|self-feeding & toilet control|responding to their name|smiling|holding their head|sitting|standing|walking|first words|phrases|eating|drinking|toileting/i.test(label)
    );
    appendReportSection(report, 'Developmental Milestone Status', milestones);

    const reflexContent = reportType === 'physiotherapist' || reportType === 'special_education'
      ? fieldValues.filter(([label]) => /reflex|ATNR|STNR|palmar grasp/i.test(label))
      : [];
    const remaining = fieldValues.filter(([label]) =>
      !identityRows.some(row => row[0] === label) &&
      !milestones.some(row => row[0] === label) &&
      !reflexContent.some(row => row[0] === label)
    );
    if (reportType === 'parent') {
      appendReportSection(report, 'Adaptive Skills & Concept Formation', remaining);
      const parentReportNote = document.createElement('p');
      parentReportNote.textContent = 'This section contains only parent-reported information and is not a standardized skills assessment.';
      report.lastElementChild.prepend(parentReportNote);
    } else {
      appendReportSection(report, 'Specialist Assessment Findings', remaining);
    }

    const reflexSection = document.createElement('section');
    const reflexHeading = document.createElement('h2');
    reflexHeading.textContent = 'Physiotherapy: Primitive Reflex Retention';
    reflexSection.appendChild(reflexHeading);
    if (reflexContent.length) {
      const list = document.createElement('dl');
      reflexContent.forEach(([label, value]) => {
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        term.textContent = label;
        detail.textContent = value;
        list.append(term, detail);
      });
      reflexSection.appendChild(list);
    } else {
      const note = document.createElement('p');
      note.textContent = 'No physiotherapy reflex findings were entered in this report.';
      reflexSection.appendChild(note);
    }
    report.appendChild(reflexSection);

    if (currentEvaluation && reportType === 'special_education') {
      const scoreRows = iepAssessment.FIELDS.map(field => [
        field.id,
        String(currentEvaluation.scores[field.id])
      ]);
      appendReportSection(report, 'Assessment Scoring Inputs', scoreRows);
      appendReportSection(report, 'Composite Score', [[
        'Prototype score',
        `${currentEvaluation.compositeScore} / ${currentEvaluation.maximumScore}`
      ]]);
      appendReportSection(report, 'Intervention Tier', [[
        'Prototype tier',
        currentEvaluation.tier.label
      ]]);
      appendReportSection(report, 'Immediate Care Scale', [[
        'Prototype scale',
        currentEvaluation.tier.careScale
      ]]);
      appendReportSection(
        report,
        'Targeted Immediate Goals (30–90 Days)',
        currentEvaluation.goals.map(goal => [goal.tag, goal.description])
      );
    } else {
      appendReportSection(report, 'Composite Score', [['Status', 'Not calculated for this workflow.']]);
      appendReportSection(report, 'Intervention Tier', [['Status', 'Not calculated for this workflow.']]);
      appendReportSection(report, 'Immediate Care Scale', [['Status', 'Not calculated for this workflow.']]);
      appendReportSection(report, 'Targeted Immediate Goals (30–90 Days)', [['Status', 'No prototype goals generated for this workflow.']]);
    }
    const specialistRecommendations = reportType === 'parent'
      ? []
      : fieldValues.filter(([label]) => /recommendation|treatment|intervention programme/i.test(label));
    appendReportSection(
      report,
      'Multi-Stakeholder Prescriptions',
      specialistRecommendations.length
        ? specialistRecommendations.map(([label, value]) => [`Specialist-entered ${label}`, value])
        : [['Status', 'No prescriptions were generated. Specialist recommendations must be entered and reviewed by an authorized professional.']]
    );

    const summary = document.createElement('section');
    const summaryHeading = document.createElement('h2');
    summaryHeading.textContent = 'NIEPID Clinical IEP Summary';
    summary.appendChild(summaryHeading);
    const summaryNote = document.createElement('p');
    summaryNote.textContent = `Prototype scoring and goals reproduce the supplied rules only. They are not clinically validated, are not a diagnosis or treatment plan, and require review by a qualified professional. ${reportType === 'parent' ? 'Parent-reported information is not a professional assessment.' : 'Only current form values are included.'}`;
    summary.appendChild(summaryNote);
    report.appendChild(summary);
    report.hidden = false;
    report.scrollIntoView({ block: 'start' });
    return report;
  }

  function printReport(form, reportType) {
    const report = buildClinicalReport(form, reportType);
    document.body.dataset.printReport = 'true';
    const cleanup = () => {
      delete document.body.dataset.printReport;
      report.hidden = true;
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup, { once: true });
    window.print();
  }

  function saveDraft(form) {
    captureDraft(form);
    showStatus('Draft kept temporarily in this open page only. It has not been saved to the server.');
  }

  function appendChildId(form) {
    const input = form.querySelector('[name="childId"]');
    input.value = childId;
  }

  function appendMilestones(payload) {
    const milestones = {};
    for (const [name] of MILESTONES) {
      const input = parentForm.elements.namedItem(`milestones.${name}`);
      if (input?.value) milestones[name] = input.value;
    }
    Object.keys(payload).forEach(key => {
      if (key.startsWith('milestones.')) delete payload[key];
    });
    payload.milestones = milestones;
    return payload;
  }

  async function submitForm(form, endpoint, extra) {
    const fields = Object.fromEntries(new FormData(form).entries());
    Object.keys(fields).forEach(key => {
      if (key.includes('.')) delete fields[key];
    });
    const payload = { ...fields, ...extra };
    payload.childId = childId;
    payload.consent = form.querySelector('[name="consent"]')?.checked === true;
    if (endpoint === '/api/child-details' && window.auticureSave) {
      showStatus(await window.auticureSave(payload));
      return;
    }
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok || result.stored !== true) {
      showStatus(result.error || 'This project cannot save records yet. Nothing was saved.');
      return;
    }
    showStatus(result.message || 'Information saved.');
  }

  function initParent() {
    parentWorkflow.hidden = false;
    renderMilestones();
    appendChildId(parentForm);
    setParentStep(0);
    renderIepSummary(parentForm, 'parent');
    parentForm.addEventListener('input', () => renderIepSummary(parentForm, 'parent'));
    parentForm.addEventListener('change', () => renderIepSummary(parentForm, 'parent'));
    document.getElementById('summaryPrintReport').addEventListener('click', () => printReport(parentForm, 'parent'));
    document.getElementById('summaryDownloadReport').addEventListener('click', () => printReport(parentForm, 'parent'));

    document.getElementById('parentPrevious').addEventListener('click', () => setParentStep(activeStep - 1));
    document.getElementById('parentNext').addEventListener('click', () => {
      const currentStep = parentForm.querySelector(`[data-step="${activeStep}"]`);
      const invalidInput = currentStep.querySelector(':invalid');
      if (invalidInput) {
        invalidInput.reportValidity();
        invalidInput.focus();
        return;
      }
      setParentStep(activeStep + 1);
    });
    document.getElementById('parentSaveDraft').addEventListener('click', () => saveDraft(parentForm));
    parentForm.addEventListener('submit', async event => {
      event.preventDefault();
      if (!parentForm.reportValidity()) return;
      try {
        await submitForm(parentForm, '/api/child-details', appendMilestones({}));
      } catch (_) {
        showStatus('Could not reach the server. No information was saved.');
      }
    });
  }

  function initSpecialist() {
    specialistWorkflow.hidden = false;
    if (assessment.role === 'special_education') {
      document.body.classList.add('child-details-specialist-dashboard');
      document.querySelector('.iep-summary-special-heading').hidden = false;
      document.getElementById('summaryDownloadReport').textContent = 'Print / Export Clinical IEP Report (PDF)';
    }
    renderAssessment();
    const form = document.getElementById('specialistAssessmentForm');
    appendChildId(form);
    renderIepSummary(form, assessment.role);
    const updateSpecialistSummary = event => {
      if (event.target.matches('[data-niepid-score]')) {
        currentEvaluation = null;
        evaluatedAt = '';
        const error = document.getElementById('niepidScoringError');
        if (error) {
          error.textContent = '';
          error.hidden = true;
        }
      }
      renderIepSummary(form, assessment.role);
    };
    form.addEventListener('input', updateSpecialistSummary);
    form.addEventListener('change', updateSpecialistSummary);
    if (assessment.role === 'special_education' && iepAssessment) {
      document.getElementById('evaluateIepAssessment').addEventListener('click', () => evaluateIepAssessment(form));
    }
    const printCurrentAssessment = () => {
      if (!evaluateIepAssessment(form)) return;
      printReport(form, assessment.role);
    };
    document.getElementById('summaryPrintReport').addEventListener('click', printCurrentAssessment);
    document.getElementById('summaryDownloadReport').addEventListener('click', printCurrentAssessment);
    document.getElementById('specialistSaveDraft').addEventListener('click', () => saveDraft(form));
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!evaluateIepAssessment(form)) return;
      if (!form.reportValidity()) return;
      const responses = {};
      for (const [id] of assessment.sections) {
        responses[id] = form.elements.namedItem(`responses.${id}`).value;
      }
      try {
        const payload = { responses };
        if (assessment.role === 'special_education' && currentEvaluation) {
          payload.niepidScores = currentEvaluation.scores;
        }
        await submitForm(form, `/api/assessments/${encodeURIComponent(assessment.role)}`, payload);
      } catch (_) {
        showStatus('Could not reach the server. No assessment was saved.');
      }
    });
  }

  if (pathname === '/child-details') {
    initParent();
  } else if (assessment) {
    initSpecialist();
  } else {
    showStatus('This assessment portal was not found.');
  }
})();
