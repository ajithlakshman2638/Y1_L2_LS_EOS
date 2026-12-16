# Our School Fair, Our Team – L2LS EOS (gamified)

The Level 2 Life Skills end-of-stage assessment (sheet `Y1_LS_BOS_EOS_RW`, tab `L2_LS`, EOS rows only) built as a fair-committee game: 3 milestones × 6 tasks, 3 stamps and a certificate.

Serve this folder with any static web server, for example `python -m http.server`. No network, build step or libraries.

## Structure
| Path | Purpose |
|---|---|
| `index.html`, `css/`, `js/` | Same layout as the sample project |
| `js/content.js` | Scenario, question and option wording from the sheet; answer keys; review text from the storyline |
| `js/story.js` | Characters, milestones, narration, task names, screen flow, voice-over text |
| `js/missions.js` | The 18 tasks |
| `js/core.js` | State and resume, scoring, SCORM adapter, sound, voice-over, drag & drop |
| `Assets/Audio/VO` | `scenario_1…8` (read once on each story slide), `question_01…18` (question only) and narration clips (title, how-to-play, teacher, map, stamp, trophy, report). Options have no voice-over |
| `Assets/Images` | Art generated with Codex image generation (uncut sheets are in `../_codex_originals/L2LS_EOS`) |

## Tasks
| Milestone | Activity | Task | What the learner does |
|---|---|---|---|
| 1 Preparation | M1-A01 | Clean-up Power-Up | Load 2 habit pictures into Kiran's list |
| | M1-A02 | Bin It Right | Sort 2 items into 2 bins |
| | M1-A03 | Friendship Bridge | Lay 1 picture plank |
| | M1-A04 | Note to Maria | Put 2 picture stamps on a note |
| | M1-A05 | Lunch-Table Move | Drag Seema's token to a scene |
| | M1-A06 | Comic Detective | Drag the magnifying glass to a panel |
| 2 Practice | M2-A01 | Medal Journal | Press a medal into the journal |
| | M2-A02 | Speak-Up Power Meter | Charge the meter with 2 cards |
| | M2-A03 | Lantern of Courage | Light 1 lantern |
| | M2-A04 | Locker Key | Unlock 1 locker |
| | M2-A05 | Thought Flip Diary | Pin 1 picture to the diary |
| | M2-A06 | Choose the Trail | Move Ananya onto a trail |
| 3 Committee | M3-A01 | Replay the Scene | Load a film strip into the screen |
| | M3-A02 | Group Spotlight | Shine the spotlight on a scene |
| | M3-A03 | Decision Desk | Put a tool on the desk |
| | M3-A04 | Pass the Mic | Give the microphone to a way of deciding |
| | M3-A05 | Leader's Board | Pin 2 action cards |
| | M3-A06 | Risk Flag | Plant a flag on what is at risk |

## Rules
- Each scenario has its own story slide before its 2 or 3 tasks, with an illustration of that story (`Assets/Images/Scenes/story_1…8.jpg`). On the task screens the story stays on screen but only the question is read.
- Pictures are visible while the question is read; they unlock when the loading bar (driven by the clip length) is full.
- A locked choice cannot be changed. No right/wrong feedback until all 18 are submitted.
- 1 point per item (the sheet gives no weights). Exact set for two-answer items; both bins for the sort.
- Progress is saved in the browser. After a first submission, later plays are practice and are not sent to the LMS.
- "Start over" (click twice) clears the current attempt.

## For content QC
- The sheet's row 27 question was missing the closing quote after `I'm still learning`; it is added.
- Rows labelled MCQ that ask for two answers (Kiran's habits, Neel's techniques) are two-choice tasks.
- Please check that no picture makes its option easier or harder than the written wording.
- Confirm age group (storyline suggests Grades 5–7) and scoring weights.
