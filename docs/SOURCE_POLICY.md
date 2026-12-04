# Reading the education routes

The route attached to a career is an example to investigate, not admission clearance. Each new route links to its programme, admissions authority or regulator. An institution-specific example does not establish a universal rule. A student can prefer the work while still needing additional subjects, a qualification, an exam or supervised practice. Related careers are alternatives, not equivalent professional licences. Costs are not quoted without an appropriate source. Study budgets and practice hours in CareerOS are planning estimates, not official programme lengths.

The older technical timeline is retained for comparison. [IIT Guwahati’s GATE 2026 guidance](https://gate2026.iitg.ac.in/) explicitly says that qualifying does not guarantee admission, a scholarship or a job. [The official NIMCET portal](https://nimcet.admissions.nic.in/) describes admission to participating MCA programmes. Neither an examination nor a stream label proves job readiness. Always refer to the notice for the actual intake, not a month mentioned in a historical example.

Opportunity directories link to official portals. The app has no live vacancy feed: examples are marked as samples, personal listings come from students, and deadline reminders use their entered dates. Check each original notice before applying. CareerOS never applies to an institution, programme or employer on a student's behalf.

## Updating the catalogue

Edit the relevant subject-area file in `src/guidance/catalog-*.ts`. Check the linked official source, scope the rule to the cited programme, preserve stable identifiers, and distinguish programme length from additional training. Add a realistic positive and a counterexample to the route or persona tests whenever a prerequisite changes. Run the catalogue integrity tests, the full suite and a browser journey before release. Do not use model output as the source of a new eligibility rule.
