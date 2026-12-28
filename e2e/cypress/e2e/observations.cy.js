describe('Observations', () => {
  beforeEach(() => {
    cy.recordNetworkActivity();
    cy.login('ngo_manager@example.com', 'Supersecret1');
    cy.visit('/');
  })

  afterEach(() => {
    cy.saveNetworkActivity('observations');
    cy.resetDB();
  });

  it('can add a new producer observation and submit it for review', () => {
    cy.get('a').contains('New observation', { timeout: 10000 }).click();
    cy.chooseObservationType('Producer');
    cy.get('select#report_field').select('Rapport 13 OGF');
    cy.get('select#country_id').select('Cameroon');
    cy.selectOption('operator_id', 'CFC');
    cy.get('[data-test-id="report-details"]').should('contain', 'OCEAN').and('contain', 'RENOI'); // from selected report
    cy.selectOption('relevant_operators', ['LOREMA', 'SAB']);
    cy.get('select[name=subcategory_id]').select('Overharvesting');
    cy.chooseOption('Did this observation occur at a physical place?', 'NO');
    cy.get('#location_information').clear().type('Custom info about location');
    cy.get('#details_field').clear().type('Here are some custom observation details');
    // evidences
    cy.chooseEvidenceType('Uploaded documents');
    cy.get('[data-test-id="documents-list-selected"]').contains('No evidence added yet').should('be.visible');
    cy.get('[data-test-id="documents-list-report"] ul li').should('have.length', 5);
    cy.get('[data-test-id="documents-list-report"] ul li').contains('li', 'Lettre').find('button').contains('Use as evidence').click();
    cy.get('[data-test-id="documents-list-report"] ul').find('li').contains('Lettre').should('not.exist');
    cy.get('[data-test-id="documents-list-selected"] ul').find('li').contains('Lettre').should('be.visible');
    cy.get('[data-test-id="documents-list-selected"] ul').find('li').contains('li', 'Lettre').contains('Already uploaded');
    // let's remove it and add it again
    // TODO: fix backend missing attachment and then add it again
    cy.get('[data-test-id="documents-list-selected"] ul li').contains('li', 'Lettre').find('button').contains('Remove').click();
    cy.get('[data-test-id="documents-list-selected"]').contains('No evidence added yet').should('be.visible');
    //cy.get('[data-test-id="documents-list-report"] ul li').contains('li', 'Lettre').find('button').contains('Use as evidence').click();
    //cy.get('[data-test-id="documents-list-selected"] ul').find('li').contains('Lettre').should('be.visible');
    // upload a new evidence
    cy.contains('button', 'Upload new evidence').click();
    cy.get('select#document_type').select('Photos');
    cy.get('#evidence_title').clear().type('Evidence photo');
    cy.get('input#evidence_field').attachFile('test_document.docx');
    cy.get('[data-test-id="documents-upload-new"]').find('button').contains('Use as evidence').click();
    // verify it was added
    cy.get('[data-test-id="documents-list-selected"] ul').find('li').contains('Evidence photo').should('be.visible');
    cy.get('[data-test-id="documents-list-selected"] ul').find('li').contains('li', 'Evidence photo').contains('To upload');

    cy.chooseOption('Severity', 'between 25% - 50% beyond the authorization');

    cy.get('#action_taken').clear().type('Actions taken by producer');
    cy.get('#concern_opinion').clear().type('Here are some producer comments');
    cy.get('#pv_field').clear().type('Citation example');
    cy.get('#litigation_status').clear().type('Litigation status example');

    cy.selectOption('law_field', 'Exploitation par autorisation');
    cy.get('button').contains('Create').click();
    cy.expectToast(/The observation has been successfully created/);
    // let's verify if everyting was correctly saved
    cy.get('otp-table tbody tr:first').find('button[aria-label=Edit]', { timeout: 10000 }).click();
    cy.location('pathname').should('include', '/observations/edit');
    cy.get('[data-test-id="observation-type"]').should('contain', 'Producer');
    cy.get('select#report_field').find('option').contains('Rapport 13 OGF').should('be.selected');
    cy.get('select#country_id').find('option').contains('Cameroon').should('be.selected');
    let observationId;
    cy.get('#id_field').invoke('val').then((value) => {
      observationId = value;
    });
    cy.expectSelectedOption('operator_id', 'CFC');
    cy.get('[data-test-id="report-details"]').should('contain', 'OCEAN').and('contain', 'RENOI');
    cy.expectSelectedOption('relevant_operators', ['LOREMA', 'SAB']);
    cy.get('select[name=subcategory_id]').find('option').contains('Overharvesting').should('be.selected');

    cy.expectChosenOption('Did this observation occur at a physical place?', 'NO');
    cy.get('#location_information').should('have.value', 'Custom info about location');
    cy.get('#details_field').should('have.value', 'Here are some custom observation details');
    cy.expectEvidenceType('Uploaded documents');
    // cy.get('[data-test-id="documents-list-selected"] ul').find('li').contains('Lettre').should('be.visible');
    cy.get('[data-test-id="documents-list-selected"] ul').find('li').contains('Evidence photo').should('be.visible');

    cy.expectChosenOption('Severity', 'between 25% - 50% beyond the authorization');

    cy.get('#action_taken').should('have.value', 'Actions taken by producer');
    cy.get('#concern_opinion').should('have.value', 'Here are some producer comments');
    cy.get('#pv_field').should('have.value', 'Citation example');
    cy.get('#litigation_status').should('have.value', 'Litigation status example');

    cy.expectSelectedOption('law_field', 'Exploitation par autorisation');
    cy.get('[data-test-id="law-details"]').should('contain', 'Article 55 (1)').and('contain', '50,000');

    cy.get('[data-test-id="metadata"]').should('contain', 'NGO Manager');

    cy.get('button').contains('Submit for review').click();
    cy.confirmDialog(/The observation will be submitted for revision. Do you want to continue/);

    cy.get('button.go-to-button').click();
    cy.then(() => cy.get('#go-to-observation-id').clear().type(observationId))
    cy.get('button').contains('Go to...').click();

    cy.contains(
      'This observation has been submitted. Once reviewed, you will be able to publish it.'
    ).should('be.visible');
  })

  it('allow to select all country FMUs if checking non concession activity checkbox - only for DRC, and keep the map when toggling the physical place', () => {
    cy.get('a').contains('New observation', { timeout: 10000 }).click();
    cy.chooseObservationType('Producer');
    cy.get('select#country_id').select('Cameroon');
    cy.get('input#non_concession_activity').should('not.exist');
    cy.get('select#country_id').select('Democratic Republic of the Congo');
    cy.get('input#non_concession_activity').should('be.visible');
    cy.selectOption('operator_id', 'CFT');

    // we are going to select FMU that belongs to country but not this operator
    cy.get('select#fmu_field').find('option').should('not.contain.text', '046/11');
    cy.get('input#non_concession_activity').check();
    cy.get('select#fmu_field').find('option').should('contain.text', '046/11');
    cy.get('select#fmu_field').select('046/11');

    // Selecting the FMU draws it and zooms onto it, so the polygon takes up a good part
    // of the map - on the world view the map falls back to it is a couple of pixels wide.
    // Waiting on that also means the zoom has finished before the toggle below.
    const expectMapZoomedOnFmu = () => {
      cy.get('div.map.leaflet-container svg path').should('exist');
      cy.get('div.map.leaflet-container').should(($map) => {
        const mapWidth = $map[0].getBoundingClientRect().width;
        const fmuWidth = $map.find('svg path')[0].getBoundingClientRect().width;
        expect(fmuWidth / mapWidth).to.be.greaterThan(0.1);
      });
    };

    // Answering NO destroys the map along with its div and YES builds a new one, which
    // used to be built off the removed map and throw on `_leaflet_pos`
    expectMapZoomedOnFmu();
    cy.chooseOption('Did this observation occur at a physical place?', 'NO');
    cy.get('div.map').should('not.exist');
    cy.chooseOption('Did this observation occur at a physical place?', 'YES');
    expectMapZoomedOnFmu();

    cy.get('button').contains('Create').click();

    // let's verify if everyting was correctly saved
    cy.get('otp-table tbody tr:first').find('button[aria-label=Edit]').click();
    cy.location('pathname').should('include', '/observations/edit');
    cy.get('input#non_concession_activity').should('be.checked');
    cy.get('select[name=fmu_field]').should('be.visible').and('not.be.disabled');
    cy.get('select[name=fmu_field]').find('option').should('have.length.at.least', 2);
    cy.get('select[name=fmu_field]').find('option').contains('046/11').should('be.selected');
  })

  it('can add a new producer directly from observation form', () => {
    cy.get('a').contains('New observation', { timeout: 10000 }).click();
    cy.chooseObservationType('Producer');
    cy.get("button:contains('Add a new producer to the list')").first().click();
    cy.get('input#name_field').type('New Producer');
    cy.get('select#type_field').select('Estate');
    cy.get('button').contains('Create').click();
    cy.expectSelectedOption('operator_id', 'New Producer');

    cy.get("button:contains('Add a new producer to the list')").last().click();
    cy.get('input#name_field').type('Another New Producer');
    cy.get('select#type_field').select('Estate');
    cy.get('button').contains('Create').click();
    cy.expectSelectedOption('relevant_operators', ['Another New Producer']);
  })

  it('can add a new governance observation and submit it for review', () => {
    cy.get('a').contains('New observation', { timeout: 10000 }).click();
    cy.chooseObservationType('Governance');
    cy.contains('[data-test-id="report-mode"] label', 'New report').click();
    cy.get('input#report_file').attachFile('test_document.pdf');
    cy.get('#report_title').clear().type('New uploaded report');
    cy.selectDate('report_date', '2023-12-30');
    cy.get('select#report_mission_type').select('Semi-mandated');
    cy.selectOption('additional_observers', ['CADDE', 'CAGDF']);
    cy.selectOption('government_id', ['DGF', 'DGRAD']);
    cy.get('select[name=subcategory_id]').select('Poor control/follow-up');
    cy.get('#details_field').clear().type('Here are some custom observation details');
    cy.chooseEvidenceType('No evidence');
    cy.chooseOption('Severity', 'No enforcement mission required undertaken');
    cy.get('#action_taken').clear().type('Actions taken by government');
    cy.get('#concern_opinion').clear().type('Here are some comments');

    cy.get('button').contains('Create').click();
    cy.expectToast(/The observation has been successfully created/);

    // let's verify if everyting was correctly saved
    cy.get('otp-table tbody tr:first').find('button[aria-label=Edit]').click();
    cy.location('pathname').should('include', '/observations/edit');

    cy.get('[data-test-id="observation-type"]').should('contain', 'Governance');
    cy.get('select#report_field').find('option').contains('New uploaded report').should('be.selected');
    cy.get('[data-test-id="report-details"]').should('contain', 'CADDE').and('contain', 'CAGDF');
    let observationId;
    cy.get('#id_field').invoke('val').then((value) => {
      observationId = value;
    });
    cy.expectSelectedOption('government_id', ['DGF', 'DGRAD']);
    cy.get('select[name=subcategory_id]').find('option').contains('Poor control/follow-up').should('be.selected');
    cy.get('#details_field').should('have.value', 'Here are some custom observation details');

    cy.expectEvidenceType('No evidence');
    // let's change evidence to Evidence presented in the report
    cy.chooseEvidenceType('Evidence presented in the report');
    cy.get('#evidence_details').clear().type('Page number 44');

    cy.expectChosenOption('Severity', 'No enforcement mission required undertaken');
    cy.get('#action_taken').should('have.value', 'Actions taken by government');
    cy.get('#concern_opinion').should('have.value', 'Here are some comments');
    cy.get('[data-test-id="metadata"]').should('contain', 'NGO Manager');

    cy.get('button').contains('Submit for review').click();
    cy.confirmDialog(/The observation will be submitted for revision. Do you want to continue/);

    cy.get('button.go-to-button').click();
    cy.then(() => cy.get('#go-to-observation-id').clear().type(observationId))
    cy.get('button').contains('Go to...').click();

    cy.contains(
      'This observation has been submitted. Once reviewed, you will be able to publish it.'
    ).should('be.visible');

    // let's verify if everyting thas was changed is correctly saved
    cy.get('[data-test-id="evidence-details"]').should('contain', 'Evidence presented in the report').and('contain', 'Page number 44');
  });

  it('can add a new government entity directly from observation form', () => {
    cy.get('a').contains('New observation', { timeout: 10000 }).click();
    cy.chooseObservationType('Governance');
    cy.selectOption('government_id', ['DGF', 'DGRAD']);
    cy.get('button').contains('Add a new government entity to the list').click();
    cy.get('input#name_field').type('New Test Entity');
    cy.get('button').contains('Create').click();
    cy.expectSelectedOption('government_id', ['DGF', 'DGRAD', 'New Test Entity']);
  })

  describe('validations', () => {
    it('displays validation errors when submitting incomplete observation form', () => {
      cy.get('a').contains('New observation', { timeout: 10000 }).click();
      cy.chooseObservationType('Producer');
      cy.get('button').contains('Submit for review').click();
      cy.contains('Please fill or select all required fields before submitting the form.');
      cy.contains('Please select an existing report or upload a new one');
      cy.contains('Please select a producer');
      cy.contains('Please select a sub-category');
      cy.contains('Please select a FMU or enter coordinates below');
      cy.contains('Please select a coordinates format');
      cy.contains('Please enter a latitude');
      cy.contains('Please enter a longitude');
      cy.contains('Please select an evidence type');
      cy.contains('Please select a severity');

      cy.chooseObservationType('Governance');
      cy.contains('Please select government entities');
      cy.contains('Please select a governance problem');
    });
  });

  it('switches between an existing and a new report', () => {
    const chooseMode = (mode) => cy.contains('[data-test-id="report-mode"] label', mode).click();

    cy.get('a').contains('New observation', { timeout: 10000 }).click();
    cy.chooseObservationType('Producer');
    chooseMode('New report');
    cy.get('#report_title').type('Half filled report');
    cy.selectOption('additional_observers', ['CADDE', 'CAGDF']);

    chooseMode('Existing report');
    cy.get('#report_title').should('not.exist');
    cy.get('select#report_field').select('Rapport 13 OGF');
    cy.get('[data-test-id="report-details"]').should('contain', 'OCEAN').and('not.contain', 'CADDE');
    cy.chooseEvidenceType('Uploaded documents');
    cy.get('[data-test-id="documents-list-report"] ul li').contains('li', 'Lettre').find('button').contains('Use as evidence').click();

    // declining to unlink the evidence keeps the report
    chooseMode('New report');
    cy.confirmDialog(/Changing the report will unlink all linked evidences/, false);
    cy.contains('[data-test-id="report-mode"] label', 'Existing report').find('input').should('be.checked');
    cy.get('select#report_field').find('option').contains('Rapport 13 OGF').should('be.selected');

    chooseMode('New report');
    cy.confirmDialog(/Changing the report will unlink all linked evidences/);
    cy.get('#report_title').should('have.value', '');
    cy.expectSelectedOption('additional_observers', ['CADDE', 'CAGDF']);
  });

  describe('evidences', () => {
    it('added evidence is correctly associated with observation report', () => {
      cy.get('a').contains('New observation', { timeout: 10000 }).click();
      cy.chooseObservationType('Producer');
      cy.get('select#report_field').select('Rapport 10 OGF');
      cy.chooseEvidenceType('Uploaded documents');
      cy.get('[data-test-id="documents-list-selected"]').contains('No evidence added yet').should('be.visible');
      // the report has no documents, so the upload form is already open
      cy.get('select#document_type').select('Company documents');
      cy.get('#evidence_title').clear().type('Some document');
      cy.get('input#evidence_field').attachFile('test_document.docx');
      cy.get('[data-test-id="documents-upload-new"]').find('button').contains('Use as evidence').click();
      // verify it was added
      cy.get('[data-test-id="documents-list-selected"] ul').find('li').contains('Some document').should('be.visible');
      cy.get('[data-test-id="documents-list-selected"] ul').find('li').contains('li', 'Some document').contains('To upload');
      cy.get('[data-test-id="documents-list-selected"] ul').find('li').contains('li', 'Some document').contains('Company documents');
      cy.get('button').contains('Create').click();

      cy.get('a').contains('New observation').click();
      cy.chooseObservationType('Producer');
      cy.get('select#report_field').select('Rapport 10 OGF');
      // let's verify if Some document is on the report document list
      cy.chooseEvidenceType('Uploaded documents');
      cy.get('[data-test-id="documents-list-report"] ul').find('li').contains('Some document').should('be.visible');
      cy.get('[data-test-id="documents-list-report"] ul').find('li').contains('li', 'Some document').contains('Company documents');
    });

    it('removes evidences associated with previous report when changing report', () => {
      cy.get('a').contains('New observation', { timeout: 10000 }).click();
      cy.chooseObservationType('Producer');
      cy.get('select#report_field').select('Rapport 13 OGF');
      // evidences
      cy.chooseEvidenceType('Uploaded documents');
      cy.get('[data-test-id="documents-list-report"] ul li').contains('li', 'Lettre').find('button').contains('Use as evidence').click();
      cy.get('[data-test-id="documents-list-selected"] ul').find('li').contains('Lettre').should('be.visible');
      cy.get('select#report_field').select('Rapport 10 OGF');
      cy.confirmDialog(/Changing the report will unlink all linked evidences from the previous report. Do you want to continue?/);
      cy.get('[data-test-id="documents-list-selected"]').contains('No evidence added yet').should('be.visible');
      cy.get('[data-test-id="documents-list-report"]').should('contain', 'There is no other evidence for this report');
    });

    it('reminds to select a report before uploading evidence', () => {
      cy.get('a').contains('New observation', { timeout: 10000 }).click();
      cy.chooseObservationType('Producer');
      cy.chooseEvidenceType('Uploaded documents');
      cy.get('[data-test-id="documents-list-report"]').should('contain', 'select the report first');
      cy.get('[data-test-id="documents-upload-new"]').should('not.exist');
      cy.get('[data-test-id="documents-list-report"]').contains('button', 'Select a report').click();
      cy.focused().should('have.id', 'report_field').select('Rapport 13 OGF');
      cy.get('[data-test-id="documents-list-report"] ul li').should('have.length', 5);
      cy.get('[data-test-id="documents-list-report"]').should('contain', 'for this report: Rapport 13 OGF');

      // a new report has no documents yet, so uploading is all that is left
      cy.contains('[data-test-id="report-mode"] label', 'New report').click();
      cy.get('[data-test-id="documents-list-report"]').should('not.exist');
      cy.get('[data-test-id="documents-upload-new"]').should('be.visible');
    });
  })
})
