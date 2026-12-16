/* ==========================================================
   story.js – characters, milestones, narration (from
   L2LS_EOS_Storyline.docx), task names and the screen flow.
   Narration never reveals or hints at answers.
   ========================================================== */
(function () {
  'use strict';
  var App = window.App = window.App || {};

  function ch(name, file, scene) { return { name: name, img: 'Characters/' + file + '.png', scene: 'Scenes/' + scene + '.jpg' }; }
  App.CHARS = {
    teacher: ch('Teacher', 'teacher', 'entrance'),
    kiran: ch('Kiran', 'kiran', 'home'),
    piya: ch('Piya', 'piya', 'classroom'),
    maria: ch('Maria', 'maria', 'classroom'),
    seema: ch('Seema', 'seema', 'lunch'),
    alina: ch('Alina', 'alina', 'lunch'),
    neel: ch('Neel', 'neel', 'field'),
    ananya: ch('Ananya', 'ananya', 'maths'),
    manav: ch('Manav', 'manav', 'committee'),
    leena: ch('Leena', 'leena', 'committee'),
    vikram: ch('Vikram', 'vikram', 'committee'),
    rhea: ch('Rhea', 'rhea', 'committee')
  };

  App.ZONES = [
    { n: 1, name: 'Preparation', sub: 'Care for yourself and others', place: 'Home, classroom & lunch', badge: 'Responsibility Stamp', chars: ['kiran', 'piya', 'seema'], x: 19, y: 60 },
    { n: 2, name: 'Practice', sub: 'Be brave and keep growing', place: 'Field & study corner', badge: 'Brave and Growing Stamp', chars: ['neel', 'ananya'], x: 50, y: 42 },
    { n: 3, name: 'Committee', sub: 'Respect, decide and lead', place: 'Fair planning room', badge: 'Team Leader Stamp', chars: ['manav', 'vikram', 'rhea'], x: 81, y: 60 }
  ];

  App.DIALOGUE = {
    opening: { who: 'teacher', lines: [
      'We have a school fair coming up. Our class needs a team that is honest, considerate and ready to solve problems.',
      'Help your classmates get prepared, and keep track of the skills you use in our fair folder.'] },
    m1: { who: 'teacher', scene: 'Scenes/home.jpg', lines: ['Milestone one, preparation. Care for yourself and others, at home, in the classroom and at lunch.'] },
    m2: { who: 'teacher', scene: 'Scenes/field.jpg', lines: ['With supplies and wellbeing in order, the team is ready for sports practice and maths feedback.'] },
    m3: { who: 'teacher', scene: 'Scenes/committee.jpg', lines: ['The committee is ready to plan together. Help them respect each other, decide and lead.'] },
    finale: { who: 'teacher', scene: 'Scenes/celebration.jpg', lines: [
      'The committee has shared a balanced plan, handed out the roles, and the fair is open!',
      'The way we treat people while working matters as much as the final result.'] }
  };

  App.VOICE_EXTRA = {
    title: 'Our School Fair, Our Team. Join the fair committee. Complete three milestones of six tasks, help your classmates and collect three stamps in the fair folder. There is no time limit. Listen to each question, make your move, then lock it in.',
    help: 'How to play. Follow the trail: there are three milestones with six tasks each. Listen first: the pictures unlock when the bar is full. Tap or drag the pictures to their place. Then press the pink button to lock your choice.',
    map_1: 'Welcome to the fair folder trail. Start with milestone one, preparation.',
    map_2: 'Your first stamp is in the folder. Milestone two, practice, is now open.',
    map_3: 'Two stamps collected. The last milestone, committee, is now open.',
    badge_1: 'You earned the Responsibility stamp.',
    badge_2: 'You earned the Brave and Growing stamp.',
    badge_3: 'You earned the Team Leader stamp.',
    trophy: 'All eighteen tasks are complete. Press submit to see your results.',
    report: 'Here is your fair folder. Read through the skills you used.'
  };

  /* one entry per question, same order as CONTENT.questions
     title = task name, guide = how to do it, cta = the lock-in button */
  function m(char, title, guide, cta) { return { char: char, title: title, guide: guide, cta: cta }; }
  App.MISSIONS = [
    m('kiran', 'Clean-up Power-Up', 'Tap or drag TWO pictures into Kiran’s “Do it now” slots.', 'Start Clean-up'),
    m('kiran', 'Bin It Right', 'Drag each item into a bin. Tap an item in a bin to take it back.', 'Close the Lids'),
    m('piya', 'Friendship Bridge', 'Drag ONE picture plank into the gap between the two friends.', 'Lay the Plank'),
    m('piya', 'Note to Maria', 'Tap or drag TWO picture stamps onto the note.', 'Send the Note'),
    m('seema', 'Lunch-Table Move', 'Drag Seema’s token onto ONE scene.', 'Make This Move'),
    m('seema', 'Comic Detective', 'Drag the magnifying glass onto ONE comic panel.', 'File the Clue'),
    m('neel', 'Medal Journal', 'Press ONE medal into Neel’s action journal.', 'Stamp the Journal'),
    m('neel', 'Speak-Up Power Meter', 'Charge the meter with TWO action cards.', 'Power Up'),
    m('neel', 'Lantern of Courage', 'Tap ONE lantern to light it.', 'Release the Lantern'),
    m('ananya', 'Locker Key', 'Drag the key onto ONE locker.', 'Open the Locker'),
    m('ananya', 'Thought Flip Diary', 'Pin ONE picture beside Ananya’s new thought.', 'Pin to Diary'),
    m('ananya', 'Choose the Trail', 'Move Ananya onto ONE trail.', 'Walk This Trail'),
    m('manav', 'Replay the Scene', 'Load ONE film strip into the discussion screen.', 'Play the Scene'),
    m('manav', 'Group Spotlight', 'Tap ONE scene to shine the spotlight on it.', 'Set the Spotlight'),
    m('vikram', 'Decision Desk', 'Drag ONE tool onto Vikram’s desk.', 'Use This Tool'),
    m('vikram', 'Pass the Mic', 'Drag the microphone to ONE way of deciding.', 'Start the Meeting'),
    m('rhea', 'Leader’s Board', 'Pin TWO action cards on Rhea’s board.', 'Share the Plan'),
    m('rhea', 'Risk Flag', 'Plant the red flag on what is most at risk.', 'Plant the Flag')
  ];

  /* one story slide per scenario; the questions that share it follow straight after */
  var TITLES = [['Kiran comes home', ['kiran']], ['The broken pencil', ['piya', 'maria']], ['Alone at lunch', ['seema', 'alina']], ['At football practice', ['neel']],
    ['The maths test', ['ananya']], ['The group discussion', ['manav', 'leena']], ['Picking the fair activity', ['vikram']], ['The group project', ['rhea']]];
  App.SCENARIOS = [];
  window.CONTENT.questions.forEach(function (q, i) {
    var last = App.SCENARIOS[App.SCENARIOS.length - 1];
    if (last && last.text === q.scenario) { last.to = i; return; }
    var t = TITLES[App.SCENARIOS.length];
    App.SCENARIOS.push({ text: q.scenario, title: t[0], who: t[1], from: i, to: i });
  });

  /* screen flow */
  var flow = [{ type: 'title' }, { type: 'dialog', id: 'opening' }];
  [1, 2, 3].forEach(function (z) {
    flow.push({ type: 'map', zone: z }, { type: 'dialog', id: 'm' + z, zone: z });
    for (var i = 0; i < 6; i++) {
      var qi = (z - 1) * 6 + i;
      App.SCENARIOS.forEach(function (sc, k) { if (sc.from === qi) flow.push({ type: 'scenario', zone: z, s: k }); });
      flow.push({ type: 'mission', zone: z, q: qi });
    }
    flow.push({ type: 'badge', zone: z });
  });
  flow.push({ type: 'dialog', id: 'finale' }, { type: 'trophy' }, { type: 'report' });
  App.FLOW = flow;

  /* text of every voice clip, used by the game and by the voice-over generator */
  App.questionSpeech = function (q) { return q.stem.replace('(Choose two)', 'Choose two.'); };
  App.scenarioClip = function (k) { return 'scenario_' + (k + 1); };
  App.clipId = function (qi) { return 'question_' + (qi < 9 ? '0' : '') + (qi + 1); };
})();
