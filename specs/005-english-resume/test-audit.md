# T066 — partial regression audit

Current checkpoint (2027-01-02): **433 audited / 92 pending / 525 selected**.
Seven unit modules (294 cases), standalone controls outside the modules below
(2), snapshot (9), traceability (9), long-career (7), font (3), feature-005
agreement (7), proper names (15), generation (19), staleness (11), readiness
integration (16), resume contract (16), translation contract (17), and
feature-005 response schemas (8) have
recorded mutation failures. The two
previously audited proper-name oracle controls are included in that module's
15 cases, not counted again among standalone controls. Likewise, the previously
audited include-skills default is included in the 16 resume contract cases, and
the two translation contract controls are included in that module's 17 cases.
This explicit inventory does not establish all of T066's scope. T066 stays open.

Current publication increment: [#229](https://github.com/joshuel09/step-job/issues/229).
Previous increments #207, #209, #211, #213, #215, #217, #219, #221, #223, #225, and #227 merged in PRs #208, #210, #212, #214, #216, #218, #220, #222, #224, #226, and #228.
Parent audit: [#203](https://github.com/joshuel09/step-job/issues/203).
Dated checkpoints below preserve historical findings and earlier limitations;
Git, Obsidian, Chromium, and local PostgreSQL are now available. Older unit
mutation evidence is recorded in this Markdown; newer exact failure IDs are
retained in the accompanying evidence JSON files and selected-case inventory.

Verified locally on 2026-12-06 against checkout HEAD `24ebaa5`, including the
existing uncommitted assertion improvements. Tracked in issue
[#203](https://github.com/joshuel09/step-job/issues/203).

Each mutation below was applied separately. The named test failed, then the
mutated source was restored byte-for-byte before continuing. No mutation is
part of the final changes.

Test paths below are relative to `apps/api/tests/unit/`.

| Injected fault | Test that failed | Observed failure |
| --- | --- | --- |
| Keep only the first three wrapped lines in `Page.line` | `test_documents_typography.py::TestALineBreakTheUserTyped::test_a_paragraph_too_wide_for_the_page_still_wraps` | Reconstructed text differs from the original paragraph |
| Reserve room for one line instead of the whole entry | `test_documents_typography.py::TestAnEntryTallerThanThePage::test_an_entry_that_fits_is_still_kept_together` | First lines stay on the old page instead of moving with the entry |
| Stop recording visited modules in `reaches` | `test_import_graph.py::TestAnIndirectPath::test_a_cycle_does_not_hang_the_walk` | `TimeoutError` after the test's two-second limit |
| Add one to the Japanese era year | `test_resume_dates.py::TestTheEraTableIsUnreachable::test_the_era_formatter_is_still_where_the_japanese_documents_read_it` | `('令和', 4)` differs from `('令和', 3)` |
| Add one to the Japanese month | `test_resume_dates.py::TestTheEraTableIsUnreachable::test_and_a_japanese_date_is_still_available_to_those_documents` | `令和3年4月` differs from `令和3年3月` |

The strengthened assertions check complete text, page positions, and exact date
values. Merely counting wrapped lines, counting distinct vertical positions,
or checking for an era name would miss the corresponding faults.

## Readiness report — 2026-12-07

All seven tests in `test_resume_readiness.py` were checked with a separate
mutation of `apps/api/app/resume/readiness.py`. Each named test failed and the
source was restored byte-for-byte after each run.

| Injected fault | Test that failed |
| --- | --- |
| Add career stories to `RENDERED_FIELDS` | `TestWhatThisDocumentReports::test_a_career_story_is_not_among_the_fields` |
| Accept stories through the report signature | `TestWhatThisDocumentReports::test_the_report_is_not_even_given_them` |
| Report a field the approval API cannot store | `TestWhatThisDocumentReports::test_every_reported_field_is_one_that_could_be_stored` |
| Remove the label for skills | `TestWhatThisDocumentReports::test_every_reported_type_can_be_named_to_the_user` |
| Include a stale career-story approval | `TestWhatTheReportLeavesOut::test_a_stale_story_approval_is_not_reported` |
| Drop every stale approval | `TestWhatTheReportLeavesOut::test_a_stale_approval_this_document_prints_is` |
| Include fresh approvals in the stale list | `TestWhatTheReportLeavesOut::test_an_approval_that_still_matches_is_not_reported` |

## Resume projection — 2026-12-08

Eleven mutations of `apps/api/app/resume/sections.py` caused fifteen distinct
tests in `test_resume_sections.py` to fail. Each mutation was restored
byte-for-byte before the next run. Tests named below are relative to that file.

| Injected fault | Tests that failed |
| --- | --- |
| oldest-first ordering | `TestOrder::test_experience_runs_newest_first`, `TestOrder::test_an_ongoing_role_is_not_buried_beneath_finished_ones`, `TestOrder::test_an_entry_with_no_start_date_sorts_last`, `TestOrder::test_education_runs_newest_first_too`, `TestOrder::test_certifications_run_newest_first` |
| drop roles without descriptions | `TestWhatTheProfileHoldsAndWhatItDoesNot::test_an_employer_with_no_description_still_appears` |
| replace ongoing end date | `TestWhatTheProfileHoldsAndWhatItDoesNot::test_an_ongoing_role_keeps_its_open_end` |
| lose identity provenance | `TestWhatTheProfileHoldsAndWhatItDoesNot::test_every_element_names_the_entry_behind_it` |
| ignore exclude-skills choice | `TestWhatTheProfileHoldsAndWhatItDoesNot::test_skills_can_be_left_out_by_the_user` |
| ignore supplied company name | `TestWhichEnglishIsUsed::test_a_supplied_employer_name_wins` |
| borrow approval across fields | `TestWhichEnglishIsUsed::test_an_approval_for_a_different_field_is_not_borrowed` |
| use whitespace approval | `TestWhichEnglishIsUsed::test_a_blank_approval_does_not_replace_the_source` |
| ignore approval language | `TestWhichEnglishIsUsed::test_another_language_is_not_used_for_an_english_resume` |
| borrow approval across entries | `TestWhichEnglishIsUsed::test_an_approval_for_a_different_entry_is_not_borrowed` |
| borrow approval across entry types | `TestWhichEnglishIsUsed::test_an_approval_of_the_same_field_on_another_type_is_not_borrowed` |

## Translation drafts — 2026-12-08

Five mutations exercised fifteen distinct test cases in
`test_translation_drafts.py`, including parametrized invalid-input cases.
The real-provider tests stub `_parse`; none of these checks contacts a model.
Both mutated source files were restored byte-for-byte after each run.

| Injected fault | Tests that failed |
| --- | --- |
| accept blank phrases | `TestAnAlternativeForWordsNobodyWrote::test_a_blank_phrase_is_refused_by_the_schema[empty]`, `TestAnAlternativeForWordsNobodyWrote::test_a_blank_phrase_is_refused_by_the_schema[spaces]`, `TestAnAlternativeForWordsNobodyWrote::test_a_blank_phrase_is_refused_by_the_schema[newline]` |
| accept a single alternative | `TestAnAmbiguousPhrase::test_the_schema_refuses_a_single_option` |
| skip blank and duplicate option validation | `TestAnAmbiguousPhrase::test_two_of_the_same_word_is_not_two_options[identical]`, `TestAnAmbiguousPhrase::test_two_of_the_same_word_is_not_two_options[identical-with-padding]`, `TestAnAmbiguousPhrase::test_two_of_the_same_word_is_not_two_options[one-blank]`, `TestAnAmbiguousPhrase::test_two_of_the_same_word_is_not_two_options[both-blank]`, `TestAnAmbiguousPhrase::test_two_of_the_same_word_is_not_two_options[blank-among-three]`, `TestAnAmbiguousPhrase::test_two_of_the_same_word_is_not_two_options[repeat-among-three]`, `TestAnAmbiguousPhrase::test_two_of_the_same_word_is_not_two_options[repeat-among-three-with-padding]` |
| trust an altered source echo | `TestTheEchoedSource::test_a_different_passage_is_an_unusable_response`, `TestTheEchoedSource::test_and_so_is_a_reworded_one` |
| accept alternatives for absent phrases | `TestAnAlternativeForWordsNobodyWrote::test_a_phrase_that_is_not_is_an_unusable_response`, `TestAnAlternativeForWordsNobodyWrote::test_one_bad_phrase_among_good_ones_is_enough` |

## Translation-draft module completed — 2026-12-10

All **43 collected cases** in `test_translation_drafts.py` now have observed
mutation failures. The previous section accounts for fifteen; the mutations
below account for the remaining twenty-eight. The recorded failure IDs were
compared with `pytest --collect-only`, with no missing case IDs. This completes
this module's audit, not T066 as a whole.

The fake-provider socket mutation was run only against the test that replaces
socket creation with a raising stub. It made no network connection. Concrete
provider calls continued to use the test's `_parse` stub. All four source files
(`fake.py`, `schemas.py`, `provider.py`, `openai_provider.py`) were restored
byte-for-byte after each mutation.

Test names below are relative to `test_translation_drafts.py`.

| Injected fault | Tests that failed |
| --- | --- |
| corrupt rendered English | `TestAConfidentRendering::test_it_renders_the_text_it_was_given`, `TestAnAmbiguousPhrase::test_the_draft_uses_one_of_the_options_it_offers` |
| corrupt echoed fake source | `TestAConfidentRendering::test_the_source_comes_back_with_it` |
| offer phrases absent from input | `TestAConfidentRendering::test_an_unambiguous_rendering_offers_no_alternatives`, `TestAnAmbiguousPhrase::test_the_choice_is_returned_rather_than_made`, `TestAnAmbiguousPhrase::test_a_phrase_absent_from_the_source_is_not_offered`, `TestAnAlternativeForWordsNobodyWrote::test_the_fake_only_offers_phrases_it_found` |
| open a socket in the fake | `TestAConfidentRendering::test_the_fake_never_reaches_the_network` |
| fake offers only one option | `TestAnAmbiguousPhrase::test_every_alternative_names_at_least_two_options` |
| omit ambiguity explanation | `TestAnAmbiguousPhrase::test_a_note_says_what_separates_them` |
| add forbidden draft fields | `TestWhatADraftCannotCarry::test_the_schema_has_no_field_for_it[summary]`, `TestWhatADraftCannotCarry::test_the_schema_has_no_field_for_it[seniority]`, `TestWhatADraftCannotCarry::test_the_schema_has_no_field_for_it[headcount]`, `TestWhatADraftCannotCarry::test_the_schema_has_no_field_for_it[team_size]`, `TestWhatADraftCannotCarry::test_the_schema_has_no_field_for_it[outcome]`, `TestWhatADraftCannotCarry::test_the_schema_has_no_field_for_it[impact]`, `TestWhatADraftCannotCarry::test_the_schema_has_no_field_for_it[level]`, `TestWhatADraftCannotCarry::test_and_an_extra_one_is_not_quietly_accepted`, `TestWhatADraftCannotCarry::test_the_fields_are_exactly_the_three` |
| reject free prose | `TestWhatADraftCannotCarry::test_but_the_rendering_itself_is_free_prose` |
| swallow outage | `TestWhenTheProviderFails::test_an_outage_is_an_outage` |
| misclassify invalid response | `TestWhenTheProviderFails::test_an_unusable_answer_is_not_an_outage` |
| transient outage never recovers | `TestWhenTheProviderFails::test_a_transient_outage_clears` |
| replace empty draft with invented text | `TestWhenTheProviderFails::test_a_blank_rendering_is_an_answer_and_not_an_error` |
| break provider protocol conformance | `TestTheBoundaryItself::test_the_fake_still_satisfies_the_protocol` |
| add profile parameter to provider | `TestTheBoundaryItself::test_a_provider_is_handed_text_and_two_languages` |
| reject faithful model output | `TestTheEchoedSource::test_a_faithful_echo_is_returned`, `TestAnAlternativeForWordsNobodyWrote::test_a_phrase_from_the_source_is_fine` |

## Resume-projection module completed — 2026-12-11

All **50 collected cases** in `test_resume_sections.py` now have observed
mutation failures. The earlier projection section accounts for fifteen; the
checks below cover the remaining thirty-five, with no missing case IDs against
the collected list. This completes this module's audit only.

Each changed file was restored byte-for-byte after each run. In addition to
projection mutations, positive-control tests were exercised by corrupting the
scanner/configuration they guard and by renaming a model column in Python
source; no database was accessed or migrated. The socket mutation
ran only under the test that replaces socket construction with a raising stub.

Test names below are relative to `test_resume_sections.py`.

| Injected fault | Tests that failed |
| --- | --- |
| discard stored approvals | `TestWhichEnglishIsUsed::test_an_approved_translation_is_used_for_a_job_title`, `TestWhichEnglishIsUsed::test_a_stale_approval_is_still_the_user_s_wording` |
| invent names instead of recorded fallback | `TestWhichEnglishIsUsed::test_without_one_the_name_appears_as_recorded` |
| accept untrimmed blank supplied names | `TestWhichEnglishIsUsed::test_a_blank_supplied_name_is_not_a_name` |
| invent untranslated role title | `TestWhichEnglishIsUsed::test_without_one_the_text_appears_as_recorded` |
| ignore supplied certification names | `TestWhichEnglishIsUsed::test_a_certification_uses_supplied_names_only` |
| invent missing certification issuer | `TestWhichEnglishIsUsed::test_a_certification_without_an_issuer_has_none` |
| drop English issuer when Japanese is absent | `TestWhichEnglishIsUsed::test_an_english_issuer_survives_a_missing_japanese_one` |
| projection opens a socket | `TestNoProviderIsReached::test_building_content_opens_no_socket` |
| add private field to every input dataclass | `TestWhatTheRendererCannotBeGiven::test_it_has_no_field_the_document_must_never_show[Contact]`, `TestWhatTheRendererCannotBeGiven::test_it_has_no_field_the_document_must_never_show[ExperienceEntry]`, `TestWhatTheRendererCannotBeGiven::test_it_has_no_field_the_document_must_never_show[EducationEntry]`, `TestWhatTheRendererCannotBeGiven::test_it_has_no_field_the_document_must_never_show[SkillEntry]`, `TestWhatTheRendererCannotBeGiven::test_it_has_no_field_the_document_must_never_show[CertificationEntry]`, `TestWhatTheRendererCannotBeGiven::test_it_has_no_field_the_document_must_never_show[ResumeContent]` |
| make inputs mutable | `TestWhatTheRendererCannotBeGiven::test_it_is_frozen[Contact]`, `TestWhatTheRendererCannotBeGiven::test_it_is_frozen[ExperienceEntry]`, `TestWhatTheRendererCannotBeGiven::test_it_is_frozen[EducationEntry]`, `TestWhatTheRendererCannotBeGiven::test_it_is_frozen[SkillEntry]`, `TestWhatTheRendererCannotBeGiven::test_it_is_frozen[CertificationEntry]`, `TestWhatTheRendererCannotBeGiven::test_it_is_frozen[ResumeContent]` |
| accept Japan profile argument | `TestWhatTheRendererCannotBeGiven::test_the_projection_never_asks_for_a_japan_profile` |
| forbidden-set control loses all entries | `TestWhatTheRendererCannotBeGiven::test_the_forbidden_set_is_not_empty` |
| package names Japan table | `TestTheTableIsNeverNamed::test_nothing_under_app_resume_names_it` |
| guard points at a missing package | `TestTheTableIsNeverNamed::test_there_were_modules_to_read` |
| name scanner silently returns nothing | `TestTheTableIsNeverNamed::test_the_walk_finds_the_name_where_it_belongs`, `TestTheTableIsNeverNamed::test_an_import_is_a_mention_before_it_is_used`, `TestTheTableIsNeverNamed::test_the_table_named_inside_a_string_is_a_mention` |
| name scanner treats prose as code | `TestTheTableIsNeverNamed::test_prose_about_it_is_not_a_mention` |
| drop contact email | `TestWhatIsReadFromTheIdentity::test_the_three_it_reads_are_there` |
| leak identity full_name_japanese | `TestWhatIsReadFromTheIdentity::test_the_four_it_does_not_read_are_not[full_name_japanese]` |
| leak identity furigana | `TestWhatIsReadFromTheIdentity::test_the_four_it_does_not_read_are_not[furigana]` |
| leak identity date_of_birth | `TestWhatIsReadFromTheIdentity::test_the_four_it_does_not_read_are_not[date_of_birth]` |
| leak identity address | `TestWhatIsReadFromTheIdentity::test_the_four_it_does_not_read_are_not[address]` |
| schema drops birth-date column | `TestWhatIsReadFromTheIdentity::test_the_identity_row_offered_more_than_was_taken` |

## Date and import-walk modules completed — 2026-12-13

The date module is now covered **45/45**, and the import-walk module **24/24**.
Recorded failure IDs were compared with each module's pytest collection, with
no missing IDs. The two Japanese-date controls and cycle guard were rechecked;
they are counted once in the cumulative total.

| Date mutation | Cases that failed |
| --- | --- |
| return an incorrect period | `TestAPeriod::test_a_finished_role_reads_as_two_months`, `TestAPeriod::test_an_entry_with_no_dates_at_all_is_empty`, `TestAPeriod::test_an_entry_with_only_an_end_gives_the_end`, `TestAPeriod::test_an_ongoing_role_reads_as_present`, `TestAPeriod::test_the_separator_is_an_en_dash` (5 cases) |
| print day precision | `TestPrecision::test_every_month_has_the_right_name`, `TestPrecision::test_the_day_never_appears` (17 cases) |
| leak an era name | `TestNoEraCanAppear::test_not_for_any_year_an_era_boundary_falls_in`, `TestNoEraCanAppear::test_not_in_any_month_of_a_year_that_straddles_a_changeover`, `TestNoEraCanAppear::test_the_module_holds_no_era_name_of_its_own` (18 cases) |
| reach the Japanese formatter | `TestTheEraTableIsUnreachable::test_it_imports_nothing_from_the_module_holding_the_eras` (1 cases) |
| use locale-dependent strftime | `TestWhatTheLocaleCannotChange::test_the_month_names_do_not_come_from_strftime` (1 cases) |
| change ongoing-role label | `TestWhatTheLocaleCannotChange::test_present_is_a_word_and_not_a_blank` (1 cases) |
| wrong Japanese era year | `TestTheEraTableIsUnreachable::test_the_era_formatter_is_still_where_the_japanese_documents_read_it` (1 cases) |
| wrong Japanese month | `TestTheEraTableIsUnreachable::test_and_a_japanese_date_is_still_available_to_those_documents` (1 cases) |

| Import-walk mutation | Cases that failed |
| --- | --- |
| miss direct imports | `test_every_way_of_reaching_the_era_module_is_seen` (8 cases) |
| report unrelated imports as forbidden | `TestAnIndirectPath::test_an_unrelated_neighbour_is_not_followed_into_a_false_positive`, `test_an_unrelated_import_is_not_reported` (7 cases) |
| resolve sibling from wrong package | `test_a_relative_import_resolves_against_the_file_and_not_the_text` (2 cases) |
| stop transitive import traversal | `TestAnIndirectPath::test_one_hop_away_is_still_reachable`, `TestAnIndirectPath::test_two_hops_away_is_too` (2 cases) |
| ignore package initializers | `TestAnIndirectPath::test_a_package_initialiser_counts`, `TestAnIndirectPath::test_the_initialiser_of_the_starting_file_counts_too` (2 cases) |
| misidentify file package | `test_the_package_of_a_file_is_what_python_would_call_it` (1 cases) |
| disable cycle visited set | `TestAnIndirectPath::test_a_cycle_does_not_hang_the_walk` (1 cases) |
| leave a fixture artifact | `test_no_fixture_module_is_left_behind` (1 cases) |

### Cycle deadline correction

A cycle injection exceeded the original test deadline during this audit. Its
handler raised `TimeoutError`, an `OSError` subclass that can be swallowed by
filesystem checks. A deterministic check with `os.stat` raising the exception
showed that `Path.is_file()` returned `False` for `TimeoutError`, while
`AssertionError` propagated. The handler now raises `AssertionError` so those
filesystem handlers cannot consume the test deadline. The cycle mutation then
failed as expected. The original historical timeout result above remains valid
for that run, but was insufficient to show the guard was reliable.

Only valid mutations with the named test failures are counted. All temporary
source changes were restored byte-for-byte; the deadline exception change is
the intentional final fix.
The synthetic leftover-fixture file was removed after its control failed.

## Typography module completed — 2026-12-14

All **37 collected cases** in `test_documents_typography.py` have observed
mutation failures, matched against the collected IDs with no missing cases.
This includes a new lowercase-A4 case added while correcting the paper-size
comparison below. Source was restored byte-for-byte after every mutation.

### Paper-size assertion correction

The former casing test compared `page_size(name)` against
`page_size(name.lower())`. For lowercase `b5`, that compared the function with
itself; even the uppercase cases agreed with an incorrect lowercase mapping.
Mapping B5 to A4 left all three original cases passing. The test now compares
both cases of A4 and B5 against ReportLab's independent paper-size constants.
Swapping the mappings causes those cases to fail. No production paper-size
mapping was changed.

Test names below are relative to `test_documents_typography.py`.

| Injected fault | Cases that failed |
| --- | --- |
| skip font registration at import | `TestTheFont::test_it_is_registered_once_at_import` (1 cases) |
| reload an already registered font | `TestTheFont::test_registering_again_does_not_reload_the_file` (1 cases) |
| silently ignore missing font | `TestTheFont::test_a_missing_font_is_refused_loudly` (1 cases) |
| swap B5 and A4 dimensions | `TestPaperSizes::test_both_conventional_japanese_sizes_are_offered`, `TestPaperSizes::test_the_name_is_read_however_it_is_cased` (5 cases) |
| use A4 for Letter | `TestPaperSizes::test_letter_is_offered_too` (1 cases) |
| accept unknown paper as A4 | `TestPaperSizes::test_an_unknown_size_is_refused_by_name` (4 cases) |
| truncate wrapped strings | `TestALineBreakTheUserTyped::test_a_single_line_is_unaffected`, `TestWrapping::test_english_breaks_at_a_space_rather_than_mid_word`, `TestWrapping::test_japanese_breaks_between_any_two_characters`, `TestWrapping::test_nothing_is_ever_cut_to_fit`, `TestWrapping::test_short_text_stays_on_one_line` (5 cases) |
| stop automatic page breaks | `TestAPageKnowsWhenItIsFull::test_a_heading_lands_on_the_same_page_as_its_first_row`, `TestAPageKnowsWhenItIsFull::test_it_starts_a_second_page_rather_than_running_off_the_first`, `TestAnEntryTallerThanThePage::test_it_runs_onto_as_many_pages_as_it_needs` (3 cases) |
| break a page with ample room | `TestAPageKnowsWhenItIsFull::test_a_heading_with_room_for_its_row_does_not_start_a_page` (1 cases) |
| reserve space by default | `TestKeepingClearOfSomething::test_nothing_is_reserved_by_default` (1 cases) |
| ignore a reserved photo box | `TestKeepingClearOfSomething::test_a_reserved_box_narrows_the_lines_beside_it` (1 cases) |
| keep narrow width below photo | `TestKeepingClearOfSomething::test_lines_below_it_have_the_full_width_again` (1 cases) |
| carry photo reservation to new page | `TestKeepingClearOfSomething::test_the_next_page_has_nothing_in_the_way` (1 cases) |
| omit section continuation label | `TestAContinuationHasSomethingToContinue::test_a_section_with_rows_carries_on_by_name` (1 cases) |
| continue an empty section | `TestAContinuationHasSomethingToContinue::test_an_empty_section_leaves_no_continuation_on_the_next_page` (1 cases) |
| mark new section as already filled | `TestAContinuationHasSomethingToContinue::test_a_section_starts_empty_again_after_its_heading`, `TestAContinuationHasSomethingToContinue::test_an_empty_section_is_not_announced_as_carrying_on` (2 cases) |
| discard user line breaks | `TestALineBreakTheUserTyped::test_consecutive_newlines_do_not_collapse`, `TestALineBreakTheUserTyped::test_each_paragraph_is_drawn_on_its_own` (2 cases) |
| retain a trailing blank line | `TestALineBreakTheUserTyped::test_a_trailing_newline_does_not_draw_an_empty_line` (1 cases) |
| drop lines from a large entry | `TestALineBreakTheUserTyped::test_a_paragraph_too_wide_for_the_page_still_wraps`, `TestAnEntryTallerThanThePage::test_a_description_of_two_hundred_paragraphs_is_all_drawn` (2 cases) |
| draw below bottom margin | `TestAnEntryTallerThanThePage::test_none_of_it_is_drawn_below_the_bottom_margin` (1 cases) |
| split an entry that fits a fresh page | `TestAnEntryTallerThanThePage::test_an_entry_that_fits_is_still_kept_together` (1 cases) |

The six modules recorded here are now complete: typography 37, import walk 24,
dates 45, readiness 7, resume projection 50, and translation drafts 43. These
sum to **206 cases**, including parameterized cases. This milestone does not
cover every API test required by T066.

## Model-boundary module completed — 2026-12-15

All **88 collected cases** in `test_ai_boundary.py` have observed mutation
failures. The saved IDs were compared with pytest collection: no missing or
extra IDs. Exact IDs and mutations are retained in
[test-audit-boundary-evidence.json](./test-audit-boundary-evidence.json), so this
checkpoint does not depend on temporary files.

The SDK mutation added an inactive `import openai` branch to each of the 75
modules checked by the existing guard, excluding its allowed gateway. Those
imports were visible to the AST check but never executed. Remaining mutations
checked concrete-provider isolation, the default provider, protocol/signature
constraints, scanner controls, and resume reachability. No SDK or model call
was made. Every changed file was restored byte-for-byte.

| Injected fault | Cases that failed |
| --- | --- |
| each feature module names a provider SDK | `test_no_feature_module_imports_a_provider_sdk` (75 cases) |
| feature code names a concrete provider | `test_no_feature_module_imports_the_concrete_provider` (1 cases) |
| default factory returns wrong provider | `test_the_default_provider_never_reaches_the_network` (1 cases) |
| provider protocol requires unavailable capability | `test_the_fake_satisfies_the_protocol` (1 cases) |
| extraction receives profile access | `test_the_provider_receives_only_text` (1 cases) |
| translation receives session access | `test_drafting_a_translation_also_receives_only_text` (1 cases) |
| boundary scanner misses all imports | `test_the_guard_sees_every_way_of_naming_the_boundary` (7 cases) |
| resume can reach provider factory | `test_generation_cannot_reach_a_model` (1 cases) |

After restoration, the seven audited unit modules pass **294 tests** together.
This checkpoint completes these unit modules only; remaining contracts and
integration tests still keep T066 open. PostgreSQL port 5433 was checked again
on this date and refused connections, and local PostgreSQL server tools were
not available on PATH.

## Scope still open

This covers 294 test cases only (including parametrized cases), across seven audited unit modules. It does **not** complete T066, which requires
checking every new API test. The local snapshot-reference assertion change is
not included in this audit. Database-backed snapshot tests and the remaining
feature-005 tests still need recorded evidence before T066 can be checked off.
On 2026-12-07 the local PostgreSQL port 5433 refused connections, so the
snapshot-reference mutation was deferred; no database test result is claimed.

The baseline command for these three unit-test files is:

```sh
uv run pytest \
  apps/api/tests/unit/test_documents_typography.py \
  apps/api/tests/unit/test_import_graph.py \
  apps/api/tests/unit/test_resume_dates.py -q
```

These selected tests do not require a database connection.

After restoring all mutations, the command above passed **105 tests**. Ruff
passed for the three test files, and `git diff --check` passed. Publishing is
pending because this session permits only read access to Git metadata.

## Schema retention and remaining inventory — 2026-12-16

Three schema-only retention checks now have observed mutation failures: adding
one binary PDF column fails both the binary-type and document-name guards;
renaming snapshot registration fails the expected-table guard. Source was
restored byte-for-byte after each mutation. The restored selection passes
**3 tests**, with the database-backed fourth test deselected. Exact failures:
[test-audit-retention-evidence.json](./test-audit-retention-evidence.json).
These checks do not establish runtime retention guarantees or validate every
possible encoded document stored in JSON.

The recorded audit now covers **297 cases**: 294 across the seven unit modules
above, plus these three schema checks. T066 remains unchecked.

Collection of explicitly selected feature-005 modules and shared guards found
**523 cases**: 297 with recorded audit evidence and **226 pending**. Of the
pending cases, 219 depend on the database engine fixture and seven do not.
[test-audit-inventory.json](./test-audit-inventory.json) records each case,
audit status, and static fixture dependency. Collection is not test execution,
and this explicit selection is not proof that every test in T066 is included.

PostgreSQL port 5433 refused connections again. Docker is installed but its
daemon is unavailable. No database test result is claimed. There are no open
PRs or new CodeRabbit comments. Publishing remains blocked by read-only Git
metadata; vault saving remains blocked by the sandbox's writable roots.


## Non-database controls completed — 2026-12-17

The seven previously pending cases without an engine fixture dependency now
have observed mutation failures. The selected seven passed before injection
and again after all source files and the contract were restored byte-for-byte.
Exact case IDs and faults are retained in
[test-audit-controls-evidence.json](./test-audit-controls-evidence.json).

| Injected fault | Guard that detected it |
| --- | --- |
| discard an invented name | proper-noun oracle negative control |
| retain document separators | proper-noun oracle positive control |
| leave one provider binding unarmed | provider trap control |
| add an uncovered provider import | complete binding-list guard |
| default to excluding skills | request default versus documented default |
| add an untested contract response | documented response-set coverage |
| omit the stale query parameter | documented filter presence |

No production change remains from these injections. No provider or model was
called: the unarmed binding returned None, and the new import was inactive.
The inventory now records **304 audited cases and 219 pending**, out of 523
explicitly collected cases. All 219 pending cases include the engine fixture;
that is a static dependency classification, not execution evidence. This
inventory does not establish the complete scope of T066, which stays open.
PostgreSQL port 5433 again refused connections. No open PR or new CodeRabbit
comment was found. Existing fixes for #202 remain unpublished, and no commit,
PR, merge, or vault save is claimed under the current filesystem restrictions.


## Snapshot label guard — 2026-12-23

With PostgreSQL available, changed DOCUMENT_REF to a wrong document label.
The literal expected-value guard failed with AssertionError; source restored
byte-for-byte and the full snapshot module passed nine tests. Exact evidence:
[test-audit-snapshot-reference-evidence.json](./test-audit-snapshot-reference-evidence.json).
Inventory now has 305 audited cases and 218 pending, out of 523 selected cases.
This does not complete T066. Full API suite also passed 1496 tests with three
skipped before this mutation; worker 15 passed using a fresh test database.


## Snapshot module completed — 2026-12-24

All nine collected snapshot cases now have observed mutation failures. Faults
covered identity ordering, omitted entry IDs, missing printed English, historic
content rebuilt from edited live rows/approvals, raw non-JSON values reaching
storage, and full identity capture leaking withheld fields. Source was restored
byte-for-byte after every mutation; the restored module passed nine tests.
The raw-values fault failed at runtime JSON serialization, not test collection.
Exact IDs: [test-audit-snapshot-evidence.json](./test-audit-snapshot-evidence.json).

The selected inventory now records 313 audited and 210 pending cases out of
523. These checkpoints do not establish the complete scope of T066, which
remains unchecked. Earlier environment restrictions are resolved.


## Traceability module completed — 2026-12-25

The runtime non-retention test passed while an injected fault retained the
actual generated PDF as hex under an extra `archive` key. The former raw/base64
signature checks did not see that encoding. The test now requires the fixture's
exact payload sections: its known identity ID, work-entry ID, and `rendered`.
Those expectations come from the fixture, not from the snapshot's own ID list.
The same hex-storage mutation now causes an assertion failure.

The documentation now states the guard's actual limits: it does not inspect
disk writes or prove that arbitrary encodings cannot be hidden inside existing
fields. No production PDF retention was observed; the defect was in the guard.

All nine traceability cases have recorded mutation failures. Six new cases
cover disagreement with the sent PDF, preserved approved English, frozen
Japanese entry copies, the fixture-edit positive control, changes reaching the
next PDF, and retained PDF bytes. The fixture control deliberately changes the
test fixture; other new mutations change production source. Every change was
restored byte-for-byte; the restored module passed nine tests.

Exact evidence:
[test-audit-traceability-evidence.json](./test-audit-traceability-evidence.json).
The selected inventory now has 319 audited and 204 pending cases out of 523.
Full T066 stays open. This publication increment is tracked in
[#209](https://github.com/joshuel09/step-job/issues/209).


## Long-career module completed — 2026-12-26

All six original long-career cases passed when an injected renderer fault
omitted every role description. They checked employers and pagination, not
whether descriptions survived. Each fixture description now carries a unique
role marker, and a new assertion requires every complete marked description
exactly once after PDF whitespace normalization. The guard detects omission,
truncation, and duplication. This is a regression-test gap; no production
renderer omission was observed. It does not assert every possible layout or
role-to-description association after arbitrary reordering.

All seven current cases have observed mutation failures: reducing the document
to one role, dropping the oldest role, incorrect page counts, wrong English or
Japanese continuation labels, and lost/shortened/duplicated descriptions.
Source was restored byte-for-byte after each injection; the restored module
passed seven tests. Exact IDs and faults:
[test-audit-long-career-evidence.json](./test-audit-long-career-evidence.json).

The new case expands the selected inventory from 523 to 524: six previously
pending cases plus one new case are verified, leaving **326 audited and 198
pending**. This remains a partial T066 audit.


## Font module completed — 2026-12-27

All three original font tests passed when a temporary renderer fault replaced
the referenced embedded TrueType programmes with empty streams. The PDF still
contained `/FontFile2`, its font resource names, and its text extraction map.
The original byte-token assertion therefore did not establish embedded data.

The embedding guard now selects the shared CJK font resources, requires their
font descriptors and embedded programme references, and reads nonempty stream
data. Missing CJK resources, descriptors, programme references, and empty
streams all fail. This is a regression-test defect; no production empty font
was observed. The guard does not rasterize glyphs or establish that arbitrary
nonempty font data is valid.

All three font cases have observed mutation failures: changing the recorded
Japanese employer, clearing/removing font programmes/descriptors, and drawing
with Helvetica instead of the shared CJK font. Every source mutation was
restored byte-for-byte; the restored module passed three tests. Exact evidence:
[test-audit-font-evidence.json](./test-audit-font-evidence.json).

The selected inventory now has **329 audited / 195 pending / 524 collected**.
Full T066 remains open.


## Feature-005 agreement selection completed — 2026-12-28

All seven original feature-005 agreement cases passed with either of two
separate faults: an approval lookup ignoring entry IDs, or an invented end
date applied only to the approved ongoing role. The approved-title test
checked only whether the English appeared anywhere, and the approved-period
test checked only its start month.

The title assertion now checks each short fixture heading against its own
employer, including unchanged titles for unapproved entries. The period
assertion checks the full expected interval, including its ongoing end.
Both reproduced faults now fail. This fixes integration-test gaps; no
production approval misbinding or invented end date was observed.

All seven selected cases have observed mutation failures for changed employer
names, wrong/reused periods, ongoing/finished-role confusion, approval binding,
and start/end drift after approval. Each source mutation was restored
byte-for-byte; the restored selection passed seven cases. Earlier Japanese-only
agreement cases in the same file are not mutation-audited by this checkpoint.
Exact evidence:
[test-audit-agreement-evidence.json](./test-audit-agreement-evidence.json).

The selected inventory now records **336 audited / 188 pending / 524 collected**.
Full T066 remains open.


## Proper-name module completed — 2026-12-28

All 14 original proper-name cases passed when an injected renderer fault
added invented English employer names on separate lines. The recorded-name
line checks could not see those additions. A new whole-page assertion for
the small fixed fixture now rejects the same fault, while retaining the
line-specific checks and their positive/negative oracle controls. This is a
test guard gap; no production invented name was observed. The exact-page
expectation is fixture-specific, not a general proper-noun recognition rule.

All 15 current module cases have mutation evidence. Thirteen newly verified
cases cover separate-line/same-line inventions, supplied/recorded names,
certification issuers, readiness name reporting and nonblocking generation,
and draft refusal type/field/reason distinctions. The two earlier oracle
controls are reused from their recorded evidence. Every new source mutation
was restored byte-for-byte; the restored module passed 15 cases. Refusal
mutations remained in validation paths, before provider selection.

Exact evidence:
[test-audit-proper-names-evidence.json](./test-audit-proper-names-evidence.json).
The new guard expands the selected inventory to **349 audited / 176 pending /
525 collected**: 12 previously pending cases plus one new case are verified.
Full T066 remains open.


## Generation module completed — 2026-12-29

All 19 original generation cases passed with a temporary router fault that
returned A4 for preview while downloads remained Letter. Extracted text was
unchanged, so the preview comparison did not see different page dimensions.
The guard now compares each page's media/crop boxes, rotation and text; list
comparison also detects different page counts/breaks. Preview-only paper,
rotation and cropping mutations now fail. This is a regression-test gap, not
an observed production preview mismatch. The guard does not rasterize pages
or prove equality of every font, graphic, color or visual detail.

All 19 generation cases have observed mutation failures across 24 faults:
contact fields, employers/order, role titles/periods, education, supplied
certification names, empty headings, include-skills behavior, private address
leakage, calendar/locale rules, response metadata, preview presentation, and
missing-profile-data/English refusals. The invalid snapshot UUID case fails
at UUID parsing; the other recorded faults trigger assertions. Each source
change was restored byte-for-byte, with every mutation isolated in its own
pytest process. The restored module passed 19 cases.

Exact evidence:
[test-audit-generation-evidence.json](./test-audit-generation-evidence.json).
Selected inventory: **368 audited / 157 pending / 525 collected**. Full T066
remains open.


## Approval staleness module completed — 2026-12-30

All 11 original staleness cases passed when a temporary story-update fault
deleted the story's approvals. The stale-story filtering case accepted an
empty report without proving a stale approval existed, and the retention
case never edited its story. Both now share explicit successful creation,
approval and source-edit setup. The filtering case verifies the actual stale
approval and current source through the translations API before checking the
resume report; the retention case checks the stored row after editing.

The old reapproval guard also passed when repeat approval deleted its row.
It now checks response success, exact new English, non-stale state, and the
retained approval through a subsequent API read before accepting an empty
stale list. It also rejects deletion followed by a valid-looking updated
response. These are test guard gaps, not observed production approval loss.

All 11 module cases have mutation evidence across 15 application-lifecycle
faults: stale/current source and English reporting, work/story retention,
rendered approvals, nonblocking readiness, missing-versus-stale distinction,
story filtering, unrelated edits, round trips and reapproval persistence.
Every source mutation was restored byte-for-byte in an isolated pytest
process; the restored module passed 11 cases. No fingerprint algorithm was
changed. Exact evidence:
[test-audit-staleness-evidence.json](./test-audit-staleness-evidence.json).

Selected inventory: **379 audited / 146 pending / 525 collected**. Full T066
remains open.


## Readiness integration module completed — 2026-12-30

All 16 original readiness integration cases passed with each of three
separate faults: rejected English-example creation, first-field source text
reused for every field, or zero UUIDs in reported entries. The absence checks
never established that the English example existed, and the multi-field test
checked only one source value and no entry IDs.

The English setup now verifies creation and a subsequent read with exact
input values. All Japanese field texts and IDs are checked; labels are tied
to entry types; proper-name/certification reports verify their IDs and source
names. Story creation/readback is explicit before checking exclusion. The
approval case verifies stored English and unchanged Japanese source before
checking that only the approved field leaves the list. These are test gaps,
not observed production readiness/source corruption.

All 16 integration cases have evidence across 24 application faults, covering
requirements, report/generation agreement, lookup semantics, field data and
identity, approval effects, positive setup, English/story filtering, names,
and certification issuers. Every source change was restored byte-for-byte in
an isolated pytest process; the restored module passed 16 cases. These are
separate from the seven readiness unit cases already counted earlier.
Exact evidence:
[test-audit-readiness-integration-evidence.json](./test-audit-readiness-integration-evidence.json).

Selected inventory: **395 audited / 130 pending / 525 collected**. Full T066
remains open.

## Resume response contract — 2026-12-31

Issue [#225](https://github.com/joshuel09/step-job/issues/225), within parent #203.
All 16 original contract cases passed under each of four separately injected
faults: force A4 for every request, remove the allowed browser origin, remove
the readiness route, and invent a positive page count of 99. These are verified
regression-test gaps, not reports of faults present in production.

The strengthened assertions read every delivered PDF page's dimensions against
standard Letter/A4 dimensions, compare the page-count header with the parsed
PDF, and check both CORS origin authorization and credentials alongside exposed
headers. The default-paper case checks both empty and omitted request bodies.
The obsolete readiness-deferred assertion is replaced by a missing-profile 404
followed by profile creation and a successful readiness response. The old 404
alone could not distinguish a missing profile from a missing route.

Seventeen separate source faults were detected across the 15 newly audited
cases. Sixteen faults produced assertion failures; the invalid-UUID response
intentionally produces a parsing ValueError instead; it is a functional response check, not a setup error.
Every fault was restored byte-for-byte, and the restored module passed all 16
cases. The include-skills default control reuses its existing December 17
evidence and contributes no new audited case. Exact failures and the four
pre-fix probes are in `test-audit-resume-contract-evidence.json`.

The selected inventory now records **410 audited / 115 pending / 525 selected**.
The readiness test's renamed node ID is reflected in the inventory. This
selection still does not prove the entire T066 scope; T066 and #203 remain open.

Verification: full API suite **1498 passed, 3 skipped**; worker suite **15 passed**;
Ruff clean. All 525 selected node IDs and static engine-fixture flags matched
fresh pytest collection after the readiness test rename.

## Translation contract effects — 2027-01-01

Issue [#227](https://github.com/joshuel09/step-job/issues/227), within parent #203.
All 17 original contract cases passed with deletion disabled, with stale
approvals discarded from listings, or with approved text rewritten. Each
fault was applied separately and restored byte-for-byte. These are verified
regression-test gaps, not observed production defects.

The approval check now verifies exact text, including surrounding spaces,
subject identity, and readback. Deletion proves that the target existed, is
gone afterward, and a second approval survives unchanged. The stale-filter
case creates two approvals, edits one source through the API, and compares
the full fresh/stale response bodies and IDs for unfiltered and filtered
requests. Drafting checks the returned subject and source and leaves no
approval stored. Provider error bodies must contain the correct code and
a nonempty message, in addition to the documented keys and status.

Twenty-one isolated source faults were detected across the 15 newly audited
cases. All temporary source changes were restored byte-for-byte, and the
restored module passed all 17 cases. The two existing documentation controls
reuse their December 17 evidence; they contribute no newly audited cases.
Exact failure IDs and the three pre-fix probes are recorded in
`test-audit-translation-contract-evidence.json`.

Selected inventory: **425 audited / 100 pending / 525 selected**. T066 and
parent #203 remain open; the selection still needs scope reconciliation.

Verification: API **1498 passed, 3 skipped**; worker **15 passed**; Ruff clean.
Fresh pytest collection matched all 525 selected node IDs and static
engine-fixture flags. No temporary production changes remain.

## Response schema formats — 2027-01-02

Issue [#229](https://github.com/joshuel09/step-job/issues/229), within parent #203.
All eight feature-005 response-schema cases passed when a draft response
contained a malformed UUID or an approval response contained a malformed
timestamp. Each fault bypassed response-model serialization using a raw JSON
response while keeping the HTTP status and field types valid. The underlying
JSON Schema validator treated format keywords as annotations, not assertions.
This is a regression-test validator defect, not an observed production fault.

The shared validator now explicitly checks UUID, date, and date-time formats.
The API's development extra includes `rfc3339-validator`, which supplies
jsonschema's optional date-time checker. Naming these formats explicitly makes
a missing checker fail during import instead of silently skipping timestamps.
Application runtime dependencies and routes are unchanged. All 59 response
schema cases passed with the format checker enabled.

Nine isolated source faults were detected across the eight selected cases:
malformed draft/approval UUIDs, malformed approval/listed/stale timestamps,
malformed nested readiness UUIDs, a draft alternative with too few options,
and missing error codes on the four error responses. Exact failure IDs and
two pre-fix probes are in `test-audit-response-schema-evidence.json`. Every
fault was restored byte-for-byte; all eight restored cases passed.

Selected inventory: **433 audited / 92 pending / 525 selected**. Remaining
selected cases are personal-data exclusion (36), translation flow (34), and
truthfulness (22 pending, with two existing controls already recorded). T066
and parent #203 remain open, including scope reconciliation.

Verification: API **1498 passed, 3 skipped**; worker **15 passed**; Ruff clean.
Fresh collection matched all 525 selected IDs and static engine-fixture flags.
Direct format controls accepted valid UUID/date/timestamp examples and rejected
an invalid UUID, February 30, and a timestamp without a timezone.
