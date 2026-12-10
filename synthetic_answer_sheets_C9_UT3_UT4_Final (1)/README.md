# Synthetic Answer Sheets: same 10 students, Class 7 to 9

**All of this is SYNTHETIC data.** The students, school, teachers and answer sheets are fictional and were generated for research and testing (e.g. AI grading, OCR, learning analytics). Keep it labelled as synthetic and don't present it as real student work.

## Batches (complete: 18 exams x 10 students x 3 subjects = 540 answer sheets)
| Folder | Class | Exam |
|---|---|---|
| `C7_UT1/` | 7 | UT-1 (Integers & fractions; Nutrition; Reading, nouns, paragraph, 'Three Questions') |
| `C7_UT2/` | 7 | UT-2 (Data handling & simple equations; Heat, acids & bases; Reading, pronouns, letter, 'The Selfish Giant') |
| `C7_HY/` | 7 | Half-Yearly, 40 marks (UT-1 + UT-2 topics plus lines & angles, triangles; respiration, physical & chemical changes; notice, diary entry, "The Happy Prince") |
| `C7_UT3/` | 7 | UT-3 (Comparing quantities; Transport in animals & plants, reproduction in plants; prepositions, adverbs, story writing, 'The Gift of the Magi') |
| `C7_UT4/` | 7 | UT-4 (Rational numbers, perimeter & area; Electricity, light; conjunctions, message writing, 'Kabuliwala') |
| `C7_FINAL/` | 7 | Final, 40 marks (whole year: exponents, algebraic expressions, symmetry; motion, forests, wastewater; notice, letter to editor, all literature) |
| `C8_UT1/` | 8 | UT-1 (Rational numbers, linear equations; Crop production, microorganisms; reported speech, informal letter, 'The Last Leaf') |
| `C8_UT2/` | 8 | UT-2 (Squares & cubes; Synthetic fibres & plastics, metals & non-metals; passive voice, article, 'The Model Millionaire') |
| `C8_HY/` | 8 | Half-Yearly, 40 marks (+ quadrilaterals, probability & pie charts; coal & petroleum, combustion; notice, formal letter, 'The Necklace') |
| `C8_UT3/` | 8 | UT-3 (Comparing quantities, algebraic identities; Conservation, cell structure; determiners, modals, speech, 'The Ransom of Red Chief') |
| `C8_UT4/` | 8 | UT-4 (Mensuration, exponents; Force & pressure, friction; relative pronouns, report writing, 'The Nightingale and the Rose') |
| `C8_FINAL/` | 8 | Final, 40 marks (whole year + factorisation, proportion; sound, chemical effects of current, eye, pollution, reproduction; email, story, 'The Open Window') |
| `C9_UT1/` | 9 | UT-1 (Number systems, polynomials; Matter, purity; reported questions, descriptive paragraph, 'How Much Land Does a Man Need?') |
| `C9_UT2/` | 9 | UT-2 (Coordinate geometry, linear equations in two variables; Atoms & molecules, structure of atom; modals, story, 'The Bet') |
| `C9_HY/` | 9 | Half-Yearly, 40 marks (+ lines & angles, triangles; cell, tissues; diary, complaint letter, 'The Lumber Room') |
| `C9_UT3/` | 9 | UT-3 (Quadrilaterals, circles; Motion, laws of motion; omission, tenses, descriptive paragraph, 'After Twenty Years') |
| `C9_UT4/` | 9 | UT-4 (Heron's formula, surface areas & volumes; Gravitation, work & energy; prepositions, informal letter, 'Rikki-Tikki-Tavi') |
| `C9_FINAL/` | 9 | Final, 40 marks (whole year + statistics; sound, food resources; diary, story, 'The Monkey's Paw') |

Each batch folder contains:
- `question_papers/`: printed question papers (PDF) + `marking_scheme.md`
- `images/`: handwriting-style scanned pages (JPG, 150 dpi), e.g. `S03_C7_UT2_English_p1.jpg`
- `answer_sheets_pdf/`: one PDF per student per subject
- `typed/`: typed version of each answer sheet (Markdown)
- `ALL_answer_sheets_<batch>.pdf`: every sheet in the batch in one file
- `question_level.csv` and `marks_summary.csv` for that batch

## Top level
- `question_level.csv`: all batches, one row per student x exam x subject x question (marks, error tags, answer text)
- `marks_summary.csv`: all batches, totals per student per exam per subject
- `student_progress_percent.csv`: each student's % score per subject across all 18 exams (Class 7 UT-1 to Class 9 Final)
- `data/students.json`: the 10 student profiles (ability, mistake habits, handwriting, growth from Class 7 to 9)
- `data/<batch>/`: question papers, marking schemes and answers as JSON

## Markup in the typed text
- `~~word~~` = crossed out by the student
- `[[word]]` = underlined in red by the teacher (error)
- `answer_text_plain` in the CSV has the markup removed.

## File naming
`<StudentID>_C<Class>_<Exam>_<Subject>` e.g. `S07_C7_UT2_Science`.

## Scoring note
UT papers are out of 20; Half-Yearly and Final papers are out of 40. Use the % columns to compare across exams.
