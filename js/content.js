/* ==========================================================
   content.js – the 18 signed-off EOS items from
   Y1_LS_BOS_EOS_RW / L2_LS. Scenario, question and option
   wording are copied word for word from the sheet. Order and
   activity IDs follow L2LS_EOS_Storyline.docx.
   `row` is the source row quoted in the storyline.
   ========================================================== */
window.CONTENT = (function () {
  var S = {
    kiran: 'After a football game, Kiran comes home sweaty and muddy with an empty plastic bottle and leftover fruit peels in his bag.',
    piya: "Piya borrowed Maria's coloured pencils and accidentally broke one. She is deciding whether to tell Maria the truth.",
    seema: "Seema notices her classmate Alina eating alone and looking sad. Seema wants to help but isn't sure what to do.",
    neel: "Neel sees a senior student teasing a younger boy for dropping the ball during football practice. Neel knows it's wrong and is feeling nervous.",
    ananya: "Ananya failed a maths test and keeps thinking, ‘I'm just bad at maths.’",
    manav: 'During a group discussion, Manav keeps interrupting his teammate Leena and reads her notebook without asking. Leena seems upset.',
    vikram: "Vikram's class has to pick one activity for the school fair. Half the class wants a science stall, and the other half wants a dance performance. Vikram is asked to help decide.",
    rhea: 'Rhea is leading a group project. One teammate is great at drawing, another at writing, but Rhea keeps assigning all tasks to herself.'
  };
  function q(id, milestone, ilm, n, row, rua, source, scenario, stem, options, correct, feedback, extra) {
    var o = { id: id, milestone: milestone, ilm: ilm, n: n, row: row, rua: rua, source: source, scenario: scenario, stem: stem,
      options: options, correct: correct, feedback: feedback,
      type: source === 'Drag & Drop' ? 'sort' : correct.length > 1 ? 'multi' : 'single' };
    if (o.type === 'multi') o.need = correct.length;
    for (var k in extra) o[k] = extra[k];
    return o;
  }
  return {
    eosId: 'L2LS_EOS', level: 2, version: '1.0.0',
    questions: [
      q('M1-A01', 1, 'L2LS02', 1, 7, 'Recall/Understand', 'MCQ', S.kiran,
        'Which of these personal hygiene habits should Kiran follow right away? (Choose two)',
        ['Brush his teeth before stepping out again', 'Bathe to clean up after his game', 'Wash his hands before having a snack', 'Keep his nails clean before his meals'],
        [1, 2], 'Bathing after the game and washing hands before a snack address Kiran’s immediate needs.'),
      q('M1-A02', 1, 'L2LS02', 2, 9, 'Application', 'Drag & Drop', S.kiran,
        'Sort the waste that Kiran has into the correct bins.',
        ['Fruit peels', 'Plastic bottle'], [0, 1], 'Fruit peels can break down naturally; plastic bottles belong in the non-biodegradable category for this task.',
        { bins: ['Biodegradable Waste', 'Non-biodegradable Waste'] }),
      q('M1-A03', 1, 'L2LS01', 1, 3, 'Recall/Understand', 'MCQ', S.piya,
        'What does telling the truth help Piya and Maria achieve?',
        ['A reason to avoid conflict', 'A stronger bond and trust', 'A chance to impress others'],
        [1], 'Telling the truth can strengthen trust even when a mistake is uncomfortable.'),
      q('M1-A04', 1, 'L2LS01', 2, 5, 'Application', 'MRQ', S.piya,
        'Which actions should Piya take if she decides to tell the truth? (Choose two)',
        ['Admit what happened', 'Wait for Maria to notice', 'Apologise sincerely', 'Ask a friend to tell Maria'],
        [0, 2], 'Owning what happened and apologising sincerely supports honest repair.'),
      q('M1-A05', 1, 'L2LS03', 1, 11, 'Recall/Understand', 'MCQ', S.seema,
        'What should Seema do to show empathy towards Alina?',
        ['Sit with Alina and cheer her up with fun stories', 'Ask Alina how she feels and offer the right help', 'Tell others so someone more helpful can step in'],
        [1], 'Empathy begins by understanding what the person needs, not assuming.'),
      q('M1-A06', 1, 'L2LS03', 2, 13, 'HOTS', 'MCQ', S.seema,
        'Why might Alina feel worse when Seema sits next to her and does most of the talking?',
        ['Because Seema is not listening or asking how Alina feels', 'Because Seema should have brought more friends along', 'Because Alina may not enjoy long conversations at lunch'],
        [0], 'Listening and asking about someone’s feelings can make support meaningful.'),
      q('M2-A01', 2, 'L2LS05', 1, 19, 'Recall/Understand', 'MCQ', S.neel,
        'What would Neel taking action despite feeling nervous show?',
        ['Courage', 'Confidence', 'Patience'], [0], 'Courage means doing what is right even when you feel nervous.'),
      q('M2-A02', 2, 'L2LS05', 2, 21, 'Application', 'MCQ', S.neel,
        'Which of these techniques should Neel use if he decides to speak up? (Choose two)',
        ['Tell the younger boy to ignore it and walk away', 'Inform a teacher about the incident later', 'Take deep breaths to calm himself first', 'Say clearly, ‘That\'s not okay. Stop!’'],
        [2, 3], 'Calm breathing and a clear boundary support safe assertiveness; get a trusted adult when necessary.'),
      q('M2-A03', 2, 'L2LS05', 3, 23, 'HOTS', 'MCQ', S.neel,
        'What does true courage mean for Neel, even if speaking up had no effect?',
        ['Courage only counts when it changes the outcome.', 'Courage means acting for what is right, not for results.', 'Courage requires others to support you first.'],
        [1], 'Courage is about the right action, not controlling how others respond.'),
      q('M2-A04', 2, 'L2LS06', 1, 25, 'Recall/Understand', 'MCQ', S.ananya,
        'What is the first step Ananya should take to rebuild her confidence?',
        ['Avoid the subject and tests until she feels ready', 'Compare her scores with those of her classmates', 'Remember past wins and focus on her strengths'],
        [2], 'Recognising past progress and strengths can help rebuild confidence.'),
      q('M2-A05', 2, 'L2LS06', 2, 27, 'Application', 'MCQ', S.ananya,
        "What does it show if Ananya changes her thought to 'I'm still learning'?",
        ['She is looking for someone to help her improve.', 'She is focusing on progress over perfection.', 'She is waiting for her teacher to push her forward.'],
        [1], 'A growth mindset values improvement, not being perfect instantly.'),
      q('M2-A06', 2, 'L2LS06', 3, 29, 'HOTS', 'MCQ', S.ananya,
        'What mindset should guide Ananya even after scoring slightly better?',
        ['Keep trying and celebrate the effort made', 'Set harder goals so there is more to achieve', 'Ask for less difficult tests to feel successful'],
        [0], 'Small improvements and effort are worth recognising while continuing to learn.'),
      q('M3-A01', 3, 'L2LS04', 1, 15, 'Recall/Understand', 'MCQ', S.manav,
        'What does Manav need to do to show genuine respect for Leena?',
        ["Compliment Leena's work so she feels more comfortable", 'Let Leena finish speaking and ask before taking her things', 'Agree with everything Leena says to avoid conflict'],
        [1], 'Respect means listening and asking permission, not just praise or agreement.'),
      q('M3-A02', 3, 'L2LS04', 2, 17, 'HOTS', 'MCQ', S.manav,
        'How could Manav have shown more consideration during the discussion?',
        ['Finish his part quickly and help Leena with hers', 'Take notes for everyone so the group stays on track', "Value Leena's input and give her space to contribute"],
        [2], "Consideration means creating space for others' ideas."),
      q('M3-A03', 3, 'L2LS07', 1, 31, 'Application', 'MCQ', S.vikram,
        'What is Vikram doing if he lists both options and thinks about what each one involves?',
        ['Finding all the problems by listing everything', 'Comparing options by weighing the pros and cons', 'Picking the idea that is easier to execute'],
        [1], 'Comparing benefits and drawbacks helps us weigh options.'),
      q('M3-A04', 3, 'L2LS07', 2, 33, 'HOTS', 'MCQ', S.vikram,
        'What should Vikram do before deciding to ensure the best outcome for the group?',
        ['Choose the option that pleases the larger group', 'Select the idea that has more student support', 'Consider different perspectives before deciding'],
        [2], 'Listening to different perspectives helps a group make a thoughtful decision.'),
      q('M3-A05', 3, 'L2LS08', 1, 35, 'Application', 'MRQ', S.rhea,
        'Which leadership actions should Rhea take to help her team work effectively? (Choose two)',
        ["Divide tasks based on each person's strengths", "Do most of the work to ensure it's done right", 'Share her ideas clearly and implement them', 'Involve everyone and acknowledge their efforts'],
        [0, 3], 'Inclusive leadership uses team strengths and recognises everyone’s effort.'),
      q('M3-A06', 3, 'L2LS08', 2, 37, 'HOTS', 'MCQ', S.rhea,
        'By not involving her team, what is Rhea most likely to lose?',
        ['The chance to get a good grade in the project', "Her team's trust and motivation to contribute", 'Extra time she could use for other tasks'],
        [1], 'When people are excluded, they may lose trust in their leader and motivation to contribute.')
    ]
  };
})();
