(function () {
  const bubble = document.getElementById('mascot-bubble');
  const head = document.getElementById('mascot-head');
  const moodBadge = document.getElementById('mascot-mood-badge');
  const runawayBtn = document.getElementById('runaway-claim-btn');

  let currentMood = 'HAPPY';
  let lastCommentTime = 0;
  let fadeTimer = null;
  let idleTimer = null;
  let wasHidden = false;
  let bottomTriggered = false;
  const lastLineByAction = {};

  const moodStyles = {
    'HAPPY': { bg: '#065f46', color: '#a7f3d0' },
    'BORED': { bg: '#475569', color: '#e2e8f0' },
    'MISSED YOU': { bg: '#831843', color: '#fbcfe8' },
    'ANNOYED': { bg: '#7f1d1d', color: '#fecaca' },
    'NERVOUS': { bg: '#854d0e', color: '#fef08a' },
    'PANICKING': { bg: '#881337', color: '#fecdd3' },
    'SCARED': { bg: '#9f1239', color: '#ffe4e6' },
    'NEUTRAL': { bg: '#92400e', color: '#fde68a' },
    'SAD': { bg: '#1e3a8a', color: '#bfdbfe' },
    'SMUG': { bg: '#581c87', color: '#e9d5ff' }
  };

  const comments = {
    click: {
      HAPPY: [
        "Ooh, decisive click! High roller energy!",
        "That button felt the love. Keep going!"
      ],
      BORED: [
        "Oh, look who finally remembered they have a mouse.",
        "A click! I was starting to think you were a statue."
      ],
      'MISSED YOU': [
        "Click away, my favorite human is back!",
        "Every click with you feels like a jackpot."
      ],
      ANNOYED: [
        "Don't take your anger out on the other buttons.",
        "Click, click, click. You're still not catching me."
      ]
    },
    scrollBottom: {
      HAPPY: [
        "You made it to the bottom! No secret chips down here, though.",
        "Rock bottom? Nah, just the footer. Head back up!"
      ],
      BORED: [
        "Scrolling to the bottom won't make me less bored.",
        "Congrats, you found the footer. Thrilling."
      ],
      'MISSED YOU': [
        "Checking every corner since you got back? Cute.",
        "Even the footer missed you!"
      ],
      ANNOYED: [
        "Running all the way to the bottom won't help you.",
        "There's nothing down here except my patience."
      ]
    },
    input: {
      HAPPY: [
        "Typing like a pro! Hope that's a lucky alias.",
        "Ooh, I love watching people type. Very mysterious."
      ],
      BORED: [
        "Searching for your dignity too, or just typing?",
        "Tap-tap-tap. Wake me up when you hit Enter."
      ],
      'MISSED YOU': [
        "Type whatever you want, I'm just glad you're here!",
        "I missed the sound of your keyboard."
      ],
      ANNOYED: [
        "Typing aggressively won't make the button sit still.",
        "Careful, you'll wear out the keyboard."
      ]
    },
    hoverVisual: {
      HAPPY: [
        "Admiring the casino art? Pure class.",
        "Looking sharp! Almost as sharp as my bow tie."
      ],
      BORED: [
        "Staring at icons won't deal the cards for you.",
        "Yes, very pretty. Are we going to play or just window-shop?"
      ],
      'MISSED YOU': [
        "Checking out the sights now that you're back?",
        "Everything shines brighter when you're looking at it."
      ],
      ANNOYED: [
        "Hands off the decor, pal.",
        "Hovering there won't bribe me."
      ]
    },
    copy: {
      HAPPY: [
        "Ctrl+C! Taking notes for your winning strategy?",
        "Copied! Don't worry, I won't tell the pit boss."
      ],
      BORED: [
        "Copying text? Must be a slow Tuesday.",
        "Paste it somewhere exciting, I dare you."
      ],
      'MISSED YOU': [
        "You can copy anything you want, welcome back!",
        "Taking a souvenir with you?"
      ],
      ANNOYED: [
        "Hey! Put that text back where you found it.",
        "Copying my casino's secrets? Rude."
      ]
    },
    dblclick: {
      HAPPY: [
        "Double-click! Twice the enthusiasm!",
        "Whoa, easy there, trigger-happy!"
      ],
      BORED: [
        "Double-clicking won't speed up time.",
        "One click wasn't enough?"
      ],
      'MISSED YOU': [
        "So excited to be back you clicked twice!",
        "Double the clicks, double the love."
      ],
      ANNOYED: [
        "Stop poking the screen!",
        "Double-clicking me won't make me cooperate."
      ]
    }
  };

  function showComment(text, force = false) {
    const now = Date.now();
    if (!force && now - lastCommentTime < 2000) return;
    lastCommentTime = now;

    bubble.textContent = text;
    bubble.classList.add('visible');

    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => {
      bubble.classList.remove('visible');
    }, 3000);
  }

  function pickLine(action) {
    const era = window.FestEra || 'now';
    const eraComments = {
      '1999': {
        click: [
          "Hold on, this is loading on dial-up… *screeching modem noises*",
          "Clicked! Saving your Fest Chips onto a 1.44MB floppy disk!"
        ],
        scrollBottom: [
          "You scrolled to the bottom! Sign my guestbook while you're down there!",
          "Careful, if someone picks up the landline phone we'll lose connection!"
        ],
        input: [
          "Typing on a beige mechanical keyboard? Respect, visitor #000042!",
          "Wait for Netscape Navigator 4.0 to finish rendering that letter…"
        ],
        hoverVisual: [
          "Behold, 16-bit pixel art! Took 4 minutes to download over 56k.",
          "Don't stare at the tiled stars too long or your CRT monitor will burn in!"
        ],
        copy: [
          "Right-click > Copy! Hope you're pasting that into Notepad.exe!",
          "Copied! Putting it on your GeoCities page?"
        ],
        dblclick: [
          "Whoa, you double-clicked like you're opening Minesweeper!",
          "Easy on that ball-mouse, clean the lint out first!"
        ]
      },
      '2010': {
        click: [
          "So glossy! Clicking feels just like a shiny Web 2.0 Aqua button!",
          "Nice click! Want me to share your chip streak on FarmVille?"
        ],
        scrollBottom: [
          "Scrolled to the footer! Look at those sweet Web 2.0 drop shadows!",
          "Bottom of the page! Hang on, Adobe Flash Player needs an update."
        ],
        input: [
          "Typing on your brand-new iPhone 4? Don't hold it the wrong way!",
          "Status update: Playing Fest Casino Night. Feeling glossy!"
        ],
        hoverVisual: [
          "Check out that specular highlight—pure 2010 gradient magic!",
          "Ooh, shiny! Every card has 40% more drop shadow than necessary."
        ],
        copy: [
          "Copied! Are you tweeting that from TweetDeck?",
          "Ctrl+C! Saving that before your BlackBerry battery dies."
        ],
        dblclick: [
          "Double-click! Did you just 'Poke' my Web 2.0 avatar?",
          "Twice the clicks, twice the glossy reflections!"
        ]
      },
      '2077': {
        click: [
          "Neural-click registered. Transmitting Fest Chips via quantum link…",
          "Button actuated, choom. Neon grid synced at 240Hz."
        ],
        scrollBottom: [
          "Sector bottom scanned. Zero rogue AIs detected in the footer.",
          "Holographic boundary reached. Reversing vertical thrusters."
        ],
        input: [
          "Direct brain-to-input stream detected. Keep typing, cyber-roller.",
          "Encrypting keystrokes in 4096-bit neon cipher…"
        ],
        hoverVisual: [
          "Hologram optics locked onto target. Looks preem, doesn't it?",
          "Scanning SVG vectors… cybernetic aesthetic confirmed."
        ],
        copy: [
          "Data shard extracted to local cyber-deck clipboard.",
          "Memory copy complete. Don't let NetWatch trace those chips!"
        ],
        dblclick: [
          "Double-tap neural impulse! Overclocking mascot thrusters!",
          "Whoa, watch the cyber-optics—that tickles in 4D!"
        ]
      }
    };

    const pool = (era !== 'now' && eraComments[era] && eraComments[era][action])
      ? eraComments[era][action]
      : ((comments[action] && comments[action][currentMood]) || comments[action].HAPPY);

    const last = lastLineByAction[action + '_' + era];
    const choices = pool.length > 1 ? pool.filter(line => line !== last) : pool;
    const chosen = choices[Math.floor(Math.random() * choices.length)];
    lastLineByAction[action + '_' + era] = chosen;
    return chosen;
  }

  function setMood(newMood, reasonText, forceComment = false) {
    if (currentMood !== newMood) {
      currentMood = newMood;
      head.setAttribute('data-mood', newMood);
      moodBadge.textContent = newMood;
      const style = moodStyles[newMood] || moodStyles.HAPPY;
      moodBadge.style.background = style.bg;
      moodBadge.style.color = style.color;

      const moodOverlays = {
        'HAPPY': '✨',
        'BORED': '💤',
        'MISSED YOU': '💖',
        'ANNOYED': '💢',
        'NERVOUS': '😰',
        'PANICKING': '😱',
        'SCARED': '😨',
        'NEUTRAL': '😐',
        'SAD': '😢',
        'SMUG': '😏'
      };
      const overlayEl = document.getElementById('mascot-mood-overlay');
      if (overlayEl) overlayEl.textContent = moodOverlays[newMood] || '✨';

      // Trigger 3D spin + bounce animation
      head.classList.remove('mascot-mood-anim');
      void head.offsetWidth;
      head.classList.add('mascot-mood-anim');
      setTimeout(() => head.classList.remove('mascot-mood-anim'), 700);
    }
    if (reasonText) {
      showComment(reasonText, forceComment);
    }
  }

  // 15-second idle timer -> BORED
  function resetIdleTimer() {
    clearTimeout(idleTimer);
    if (currentMood === 'BORED') {
      setMood('HAPPY', "Oh! You're alive! Welcome back to the table.", false);
    }
    idleTimer = setTimeout(() => {
      setMood('BORED', "Hello? Earth to high roller? I'm literally twiddling my feathers here.", true);
    }, 15000);
  }

  ['mousemove', 'keydown', 'scroll', 'click', 'touchstart'].forEach(evt => {
    window.addEventListener(evt, resetIdleTimer, { passive: true });
  });
  resetIdleTimer();

  // Tab switch -> MISSED YOU
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      wasHidden = true;
    } else if (wasHidden) {
      wasHidden = false;
      setMood('MISSED YOU', "You came back! I thought you left me for another casino!", true);
      resetIdleTimer();
    }
  });

  let suppressNextClick = false;

  // Action 1: Clicks on buttons or links
  document.addEventListener('click', (e) => {
    if (e.target.closest('#mascot-widget')) {
      if (suppressNextClick) {
        suppressNextClick = false;
        return;
      }
      showComment("Hey, that tickles! Easy on the pixels!", true);
      return;
    }
    if (e.target.closest('button, a')) {
      showComment(pickLine('click'));
    }
  });

  // Action 2: Scroll to bottom
  window.addEventListener('scroll', () => {
    const nearBottom = (window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 60);
    if (nearBottom && !bottomTriggered) {
      bottomTriggered = true;
      showComment(pickLine('scrollBottom'));
    } else if (!nearBottom) {
      bottomTriggered = false;
    }
  }, { passive: true });

  // Action 3: Typing in a field
  document.addEventListener('input', (e) => {
    if (e.target.matches('input, textarea')) {
      showComment(pickLine('input'));
    }
  });

  // Action 4: Hovering over an image / SVG / playing card
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest('#mascot-widget')) return;
    if (e.target.closest('img, svg, .playing-card')) {
      showComment(pickLine('hoverVisual'));
    }
  });

  // Action 5: Copying text
  document.addEventListener('copy', () => {
    showComment(pickLine('copy'));
  });

  // Bonus Action: Double-click
  document.addEventListener('dblclick', (e) => {
    if (!e.target.closest('#mascot-widget')) {
      showComment(pickLine('dblclick'));
    }
  });

  // THE RUNAWAY BUTTON (Keyboard Tab + Enter is never blocked)
  if (runawayBtn) {
    let chaseCount = 0;
    let surrendered = false;
    const mockLines = [
      "Haha, too slow! Catch me if you can!",
      "Nice try! That button has commitment issues.",
      "Nope! Third time's NOT the charm!"
    ];
    const offsets = [
      { x: 65, y: -38 },
      { x: -70, y: 24 },
      { x: 55, y: 32 }
    ];

    runawayBtn.addEventListener('mouseenter', () => {
      if (surrendered) return;
      if (chaseCount < 3) {
        const pos = offsets[chaseCount % offsets.length];
        runawayBtn.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
        setMood('ANNOYED', mockLines[chaseCount], true);
        chaseCount++;
      } else {
        surrendered = true;
        runawayBtn.style.transform = 'translate(0, 0)';
        runawayBtn.textContent = 'Fine. You win. — Claim 1,000 Chips';
        setMood('ANNOYED', "Fine. You win.", true);
      }
    });
  }

  // Expose selected avatar face hook
  window.setMascotAvatar = function(av) {
    if (!av) return;
    const faceEl = document.getElementById('mascot-face-emoji');
    if (faceEl) faceEl.textContent = av;
    const iwIcon = document.getElementById('iw-candidate-icon');
    if (iwIcon) iwIcon.textContent = av;
    const iwStartIcon = document.getElementById('iw-start-candidate-icon');
    if (iwStartIcon) iwStartIcon.textContent = av;
    try { localStorage.setItem('fest_selected_avatar', av); } catch (e) {}
  };
  try {
    const savedAv = localStorage.getItem('fest_selected_avatar');
    if (savedAv) window.setMascotAvatar(savedAv);
  } catch (e) {}

  // Expose helper hooks for Drop 3 (Interview Showdown & CEO Reward)
  window.setMascotInterviewMood = function(mood, comment) {
    setMood(mood, comment, !!comment);
  };
  window.applyCeoMascotOutfit = function(unlocked) {
    head.classList.toggle('ceo-unlocked', !!unlocked);
    const nameEl = document.getElementById('mascot-name');
    if (nameEl) {
      nameEl.textContent = unlocked ? '👑 CEO Chips' : 'Chips Bot';
    }
  };

  // Check persisted CEO reward on startup
  try {
    const saved = JSON.parse(localStorage.getItem('fest_interview_record') || '{}');
    if (saved.hiredUnlocked) window.applyCeoMascotOutfit(true);
  } catch (e) {}

  // Expose era greeting hook
  window.showMascotEraGreeting = function(era) {
    const greetings = {
      '1999': "Hold on, this is loading on dial-up… Welcome to 1999!",
      '2010': "Check out my glossy Web 2.0 shine! It's 2010, baby!",
      '2077': "Hologram neural-link online. Welcome to 2077, choom!",
      'now': "Back in the present! Looking crisp and modern."
    };
    showComment(greetings[era] || greetings.now, true);
  };

  // ==================== HORIZONTAL LEFT <-> RIGHT PATROL & FULL-SCREEN DRAG ====================
  const widget = document.getElementById('mascot-widget');
  const card = document.getElementById('mascot-card');
  const margin = 14;
  let posX = margin;
  let posY = Math.max(margin, window.innerHeight - 135);
  let velX = 1.45; // Moves left -> right first, then bounces right -> left
  let isDragging = false;
  let didDrag = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragOffsetX = 0;
  let dragOffsetY = 0;

  function getBounds() {
    const rect = widget.getBoundingClientRect();
    const w = rect.width || 96;
    const h = rect.height || 118;
    return {
      maxX: Math.max(margin, window.innerWidth - w - margin),
      maxY: Math.max(margin, window.innerHeight - h - margin)
    };
  }

  function applyWidgetTransform() {
    widget.classList.toggle('bubble-right', posX < window.innerWidth / 2);
    widget.style.transform = `translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0)`;
  }

  function clampMascotToViewport() {
    const { maxX, maxY } = getBounds();
    if (posX < margin) posX = margin;
    if (posX > maxX) posX = maxX;
    if (posY < margin) posY = margin;
    if (posY > maxY) posY = maxY;
    applyWidgetTransform();
  }

  window.addEventListener('resize', () => {
    clampMascotToViewport();
    showComment("Resizing the window? The casino adapts. The house ALWAYS adapts.");
  }, { passive: true });

  // Drag anywhere across the viewport (mouse + touch via Pointer Events)
  card.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDragging = true;
    didDrag = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragOffsetX = e.clientX - posX;
    dragOffsetY = e.clientY - posY;
    card.classList.add('dragging');
    if (card.setPointerCapture) card.setPointerCapture(e.pointerId);
  });

  let userMovedMascot = false;

  card.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    if (Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) > 5) {
      didDrag = true;
      userMovedMascot = true;
    }
    const { maxX, maxY } = getBounds();
    posX = Math.max(margin, Math.min(maxX, e.clientX - dragOffsetX));
    posY = Math.max(margin, Math.min(maxY, e.clientY - dragOffsetY));
    applyWidgetTransform();
  });

  function endDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    card.classList.remove('dragging');
    if (didDrag) {
      suppressNextClick = true;
    }
    if (card.releasePointerCapture && e.pointerId !== undefined) {
      try { card.releasePointerCapture(e.pointerId); } catch (err) {}
    }
  }
  card.addEventListener('pointerup', endDrag);
  card.addEventListener('pointercancel', endDrag);

  function animateMascot() {
    const atDesk = window.FestActiveTab === 'table' || window.FestActiveTab === 'interview';
    const isTrapped = document.body.classList.contains('sabotaged');
    const bouncerOpen = !document.getElementById('bouncer-gate-modal')?.classList.contains('hidden');
    const regOpen = !document.getElementById('registration-modal')?.classList.contains('hidden');
    const modalOpen = bouncerOpen || regOpen;
    const { maxX, maxY } = getBounds();

    if (!isDragging) {
      if (modalOpen || atDesk || isTrapped) {
        // Park neatly in the bottom-right corner outside modals & desk controls unless manually moved
        if (!userMovedMascot) {
          posX = maxX;
          posY = maxY;
          applyWidgetTransform();
        }
      } else {
        posX += velX;

        // Strictly left -> right, bounce, then right -> left
        if (posX <= margin) {
          posX = margin;
          velX = Math.abs(velX);
        } else if (posX >= maxX) {
          posX = maxX;
          velX = -Math.abs(velX);
        }

        if (posY < margin) posY = margin;
        if (posY > maxY) posY = maxY;
        applyWidgetTransform();
      }
    }
    requestAnimationFrame(animateMascot);
  }

  clampMascotToViewport();
  requestAnimationFrame(animateMascot);
})();

(function () {
  const STORAGE_KEY = 'fest_interview_record';
  let record = { wins: 0, losses: 0, hiredUnlocked: false };
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    record = {
      wins: parsed.wins || 0,
      losses: parsed.losses || 0,
      hiredUnlocked: !!parsed.hiredUnlocked
    };
  } catch (e) {}

  // Question bank specifically about Fest Casino Night (9 questions, 3 reply strengths each)
  const QUESTION_BANK = [
    {
      question: "Why should Neon Mirage hire you over a toaster? You give everyone 1,000 free Fest Chips on day one!",
      replies: [
        { text: "A toaster only burns bread; I bring 1,000 free Fest Chips and zero financial heartbreak!", type: "witty", damage: 25, rexLine: "Tch... okay, zero-debt onboarding actually slaps." },
        { text: "Free play chips keep the whole campus engaged without real-money risk.", type: "safe", damage: 10, rexLine: "Safe corporate answer. Boring, but acceptable." },
        { text: "Wait... does the toaster come with a dental plan?", type: "cringe", damage: -20, rexLine: "Next! HR, escort this owl out." }
      ]
    },
    {
      question: "Your 'Claim 1,000 Fest Chips' button literally runs away from the user's mouse. Explain yourself!",
      replies: [
        { text: "Only high rollers with fast reflexes—or keyboard pros using Tab + Enter—deserve the VIP feel!", type: "witty", damage: 25, rexLine: "Wait—accessible AND chaotic? I hate how much I respect that." },
        { text: "It's just a fun little surprise before entering the casino lobby.", type: "safe", damage: 10, rexLine: "Predictable spin. My patience barely flinched." },
        { text: "Honestly, the button is terrified of commitment, just like me.", type: "cringe", damage: -20, rexLine: "At least you're honest about being unhireable." }
      ]
    },
    {
      question: "What happens at Fest Casino Night when a player loses every single chip? Do you just laugh at them?",
      replies: [
        { text: "Never! Our Bust Relief button drops +250 rescue chips so nobody gets left in the cold.", type: "witty", damage: 25, rexLine: "Gah! Empathy AND retention metrics?! Stop making sense!" },
        { text: "They can use the one-time Bust Relief option to get 250 more chips.", type: "safe", damage: 10, rexLine: "Reading the manual aloud isn't impressive, bird." },
        { text: "I tell them to go cry in the Leaderboard search bar.", type: "cringe", damage: -20, rexLine: "Even I'm a shark and THAT was too cold." }
      ]
    },
    {
      question: "In Blackjack 21, why would any player pick Fest Casino Night over our flashy Neon Mirage tables?",
      replies: [
        { text: "Because our emerald felt deals clean 3:2 Blackjacks without blinding players in neon magenta!", type: "witty", damage: 25, rexLine: "HEY! Neon magenta is a lifestyle choice, owl!" },
        { text: "We offer Hit, Stand, and Double Down with fair deck shuffling.", type: "safe", damage: 10, rexLine: "Textbook. You sound like a PDF." },
        { text: "I usually forget whether Ace is 1 or 11 anyway.", type: "cringe", damage: -20, rexLine: "You're applying to a CASINO and you don't know Aces?!" }
      ]
    },
    {
      question: "Talk to me about Fest Roulette. Zero to 36—why should I trust an owl near a spinning wheel?",
      replies: [
        { text: "Because with 360-degree owl vision, I spot a 36x single-number hit before the ball even drops!", type: "witty", damage: 25, rexLine: "Okay, sharp eyes... I'll give you half a smirk for that." },
        { text: "Our roulette supports Red, Black, Dozens, and Green 0 payouts.", type: "safe", damage: 10, rexLine: "Riveting. Did you copy-paste that from Rules Guide?" },
        { text: "I get dizzy looking at the wheel and usually bet on purple.", type: "cringe", damage: -20, rexLine: "There IS NO PURPLE on a roulette wheel!" }
      ]
    },
    {
      question: "Where do you see yourself in 5 minutes if Card Hi-Lo Streak goes wrong?",
      replies: [
        { text: "Cashing out at a 12x streak multiplier while your jaw hits the Neon Mirage floor!", type: "witty", damage: 25, rexLine: "Bold claim! My blood pressure just spiked." },
        { text: "Playing it smart and cashing out after a safe 1.4x or 2.0x call.", type: "safe", damage: 10, rexLine: "Risk-averse. Not bad, not thrilling." },
        { text: "Probably hiding under Table 4 hoping ties don't count.", type: "cringe", damage: -20, rexLine: "Ties push safely! Do you even work at your own casino?!" }
      ]
    },
    {
      question: "Your 7 Up / 7 Down Dice game pays 5x on Exact 7. Isn't that way too generous?",
      replies: [
        { text: "It's called 'Fest' Casino Night, Rex—we bring hype to the campus, not Stingy Shark vibes!", type: "witty", damage: 25, rexLine: "Oof! Low blow on the shark pun... I'm sweating." },
        { text: "The 5x payout balances the lower probability of rolling an exact 7.", type: "safe", damage: 10, rexLine: "Basic math. Congratulations, you passed 4th grade." },
        { text: "Wait, two 6-sided dice can roll a 1, right?", type: "cringe", damage: -20, rexLine: "Two dice minimum is 2! Security!" }
      ]
    },
    {
      question: "Your entire job right now is sitting in the corner making sarcastic comments at visitors. Call that a career?",
      replies: [
        { text: "Hey, commenting on clicks, scrolls, copies, and 15-second naps in full 3D is elite multitasking!", type: "witty", damage: 25, rexLine: "Ugh... fine, your 3D CSS posture IS better than mine." },
        { text: "Interactive feedback makes the platform feel more alive for users.", type: "safe", damage: 10, rexLine: "Buzzword bingo! You get a tiny polite nod." },
        { text: "Sometimes I forget what tab I'm on and just stare at the floor.", type: "cringe", damage: -20, rexLine: "We're definitely not hiring a spacing-out owl." }
      ]
    },
    {
      question: "[HARD MODE] Give me one reason our Leaderboard players shouldn't abandon Fest Casino Night tonight!",
      hardOnly: true,
      replies: [
        { text: "Because real campus bragging rights on our live Leaderboard beat fake neon bots every single night!", type: "witty", damage: 25, rexLine: "Grrr! Don't call my Mirage VIPs bots!" },
        { text: "Players enjoy tracking their department rank and chip totals.", type: "safe", damage: 10, rexLine: "Mildly convincing. Moving on." },
        { text: "Actually, your neon purple theme DOES look kinda cool...", type: "cringe", damage: -20, rexLine: "You just pitched MY company against yourself! Embarrassing!" }
      ]
    }
  ];

  // DOM elements
  const winsEl = document.getElementById('iw-wins');
  const lossesEl = document.getElementById('iw-losses');
  const rewardPill = document.getElementById('interview-reward-pill');
  const diffSelect = document.getElementById('iw-difficulty');
  const confBox = document.getElementById('iw-confidence-box');
  const patBox = document.getElementById('iw-patience-box');
  const confVal = document.getElementById('iw-confidence-val');
  const patVal = document.getElementById('iw-patience-val');
  const confBar = document.getElementById('iw-confidence-bar');
  const patBar = document.getElementById('iw-patience-bar');
  const candMoodEl = document.getElementById('iw-candidate-mood');
  const comboBadge = document.getElementById('iw-combo-badge');

  const startScreen = document.getElementById('iw-start-screen');
  const battleStage = document.getElementById('iw-battle-stage');
  const endScreen = document.getElementById('iw-end-screen');
  const startBtn = document.getElementById('iw-start-btn');
  const rematchBtn = document.getElementById('iw-rematch-btn');
  const roundLabel = document.getElementById('iw-round-label');
  const timerBar = document.getElementById('iw-timer-bar');
  const timerText = document.getElementById('iw-timer-text');
  const questionEl = document.getElementById('iw-question-text');
  const reactionBox = document.getElementById('iw-reaction-box');
  const repliesGrid = document.getElementById('iw-replies-grid');
  const superBtn = document.getElementById('iw-super-btn');
  const nextBtn = document.getElementById('iw-next-btn');

  let confidence = 100;
  let patience = 100;
  let roundIndex = 0;
  let deck = [];
  let wittyStreak = 0;
  let totalWitty = 0;
  let superUsed = false;
  let roundLocked = false;
  let typeInterval = null;
  let countdownInterval = null;
  let timeLeft = 10;
  let maxTime = 10;

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function syncRecordUI() {
    winsEl.textContent = record.wins;
    lossesEl.textContent = record.losses;
    rewardPill.classList.toggle('hidden', !record.hiredUnlocked);
    if (window.applyCeoMascotOutfit) {
      window.applyCeoMascotOutfit(record.hiredUnlocked);
    }
  }

  function saveRecord() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch (e) {}
    syncRecordUI();
  }

  function shakeMeter(box) {
    box.classList.remove('meter-hit-shake', 'meter-hit-flash');
    void box.offsetWidth;
    box.classList.add('meter-hit-shake', 'meter-hit-flash');
  }

  function updateMeters() {
    confidence = Math.max(0, Math.min(100, confidence));
    patience = Math.max(0, Math.min(100, patience));

    confVal.textContent = `${confidence} / 100`;
    patVal.textContent = `${patience} / 100`;
    confBar.style.width = `${confidence}%`;
    patBar.style.width = `${patience}%`;

    // Update Candidate mood based on Confidence (Drop 2 integration)
    if (confidence >= 65) {
      candMoodEl.textContent = 'CONFIDENT';
      candMoodEl.className = 'text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-900/70 text-emerald-300';
      if (window.setMascotInterviewMood) window.setMascotInterviewMood('HAPPY');
    } else if (confidence >= 30) {
      candMoodEl.textContent = 'NERVOUS';
      candMoodEl.className = 'text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-900/70 text-amber-300';
      if (window.setMascotInterviewMood) window.setMascotInterviewMood('NERVOUS', "Uh oh... things are getting sweaty.");
    } else {
      candMoodEl.textContent = 'PANICKING';
      candMoodEl.className = 'text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-rose-900/80 text-rose-200 animate-pulse';
      if (window.setMascotInterviewMood) window.setMascotInterviewMood('PANICKING', "ABORT! ABORT! My confidence is melting!");
    }

    // Update Combo Badge
    if (wittyStreak >= 2) {
      comboBadge.classList.remove('hidden');
      comboBadge.textContent = wittyStreak >= 3 ? `🔥 ${wittyStreak}x DOUBLE DMG!` : `🔥 ${wittyStreak}x STREAK`;
    } else {
      comboBadge.classList.add('hidden');
    }

    // Super Move availability (unlocked after 2 witty replies)
    if (!superUsed && totalWitty >= 2 && !roundLocked) {
      superBtn.disabled = false;
      superBtn.textContent = '⚡ SUPER: Counter-Question (READY!)';
    } else if (superUsed) {
      superBtn.disabled = true;
      superBtn.textContent = '⚡ SUPER: Counter-Question (Used)';
    } else {
      superBtn.disabled = true;
      superBtn.textContent = `⚡ SUPER: Counter-Question (${totalWitty}/2 Witty)`;
    }
  }

  function clearTimers() {
    clearInterval(typeInterval);
    clearInterval(countdownInterval);
  }

  function getDiffSettings() {
    const val = diffSelect.value;
    if (val === 'easy') return { time: 12, cringePenalty: 15, timeoutPenalty: 15 };
    if (val === 'hard') return { time: 7, cringePenalty: 25, timeoutPenalty: 25 };
    return { time: 10, cringePenalty: 20, timeoutPenalty: 20 };
  }

  function startGame() {
    clearTimers();
    const diff = getDiffSettings();
    maxTime = diff.time;
    confidence = 100;
    patience = 100;
    roundIndex = 0;
    wittyStreak = 0;
    totalWitty = 0;
    superUsed = false;

    const pool = diffSelect.value === 'hard'
      ? QUESTION_BANK
      : QUESTION_BANK.filter(q => !q.hardOnly);
    deck = shuffle(pool);

    startScreen.classList.add('hidden');
    endScreen.classList.add('hidden');
    battleStage.classList.remove('hidden');
    updateMeters();
    loadRound();
  }

  function loadRound() {
    clearTimers();
    if (roundIndex >= deck.length) {
      deck = shuffle(QUESTION_BANK.filter(q => diffSelect.value === 'hard' || !q.hardOnly));
      roundIndex = 0;
    }
    roundLocked = false;
    const item = deck[roundIndex];
    roundLabel.textContent = `Round ${roundIndex + 1}`;
    reactionBox.classList.add('hidden');
    nextBtn.classList.add('hidden');
    repliesGrid.innerHTML = '';

    // Reset timer UI
    timeLeft = maxTime;
    timerText.textContent = `${timeLeft}s`;
    timerBar.style.width = '100%';
    timerBar.className = 'h-full bg-gradient-to-r from-cyan-400 to-fuchsia-500 transition-all duration-200';

    // Typewriter effect for Rex's question
    questionEl.textContent = '';
    let charIdx = 0;
    const fullText = item.question;
    typeInterval = setInterval(() => {
      charIdx++;
      questionEl.textContent = fullText.slice(0, charIdx);
      if (charIdx >= fullText.length) {
        clearInterval(typeInterval);
        renderReplies(item);
        startCountdown();
      }
    }, 20);
  }

  function renderReplies(item) {
    const shuffledReplies = shuffle(item.replies);
    repliesGrid.innerHTML = '';
    shuffledReplies.forEach(rep => {
      const btn = document.createElement('button');
      btn.className = 'w-full text-left px-4 py-3.5 rounded-xl bg-gray-900/90 hover:bg-fuchsia-950/60 border border-gray-700 hover:border-cyan-400/70 text-sm text-gray-100 font-medium transition flex items-center justify-between gap-3';
      btn.innerHTML = `<span>${rep.text}</span><span class="text-[11px] text-cyan-300/80 font-bold shrink-0">Pick →</span>`;
      btn.onclick = () => handleAnswer(rep);
      repliesGrid.appendChild(btn);
    });
    updateMeters();
  }

  function startCountdown() {
    clearInterval(countdownInterval);
    countdownInterval = setInterval(() => {
      if (roundLocked) {
        clearInterval(countdownInterval);
        return;
      }
      timeLeft--;
      timerText.textContent = `${Math.max(0, timeLeft)}s`;
      const pct = Math.max(0, (timeLeft / maxTime) * 100);
      timerBar.style.width = `${pct}%`;
      if (timeLeft <= 3) {
        timerBar.className = 'h-full bg-rose-500 animate-pulse transition-all duration-200';
      }
      if (timeLeft <= 0) {
        clearInterval(countdownInterval);
        handleTimeout();
      }
    }, 1000);
  }

  function handleTimeout() {
    if (roundLocked) return;
    roundLocked = true;
    clearTimers();
    const penalty = getDiffSettings().timeoutPenalty;
    wittyStreak = 0;
    confidence -= penalty;
    shakeMeter(confBox);
    disableReplyButtons();
    showReaction(`⏰ TIME'S UP! Rex glares: "Froze under pressure? Confidence −${penalty}!"`, 'rose');
    finalizeExchange();
  }

  function handleAnswer(rep) {
    if (roundLocked) return;
    roundLocked = true;
    clearTimers();
    disableReplyButtons();

    if (rep.type === 'witty') {
      wittyStreak++;
      totalWitty++;
      const dmg = wittyStreak >= 3 ? rep.damage * 2 : rep.damage;
      patience -= dmg;
      shakeMeter(patBox);
      const comboTag = wittyStreak >= 3 ? ' 🔥 3x COMBO DOUBLE DAMAGE!' : '';
      showReaction(`💬 Rex: "${rep.rexLine}" (Patience −${dmg}${comboTag})`, 'cyan');
    } else if (rep.type === 'safe') {
      wittyStreak = 0;
      patience -= rep.damage;
      shakeMeter(patBox);
      showReaction(`💬 Rex: "${rep.rexLine}" (Patience −${rep.damage})`, 'emerald');
    } else {
      wittyStreak = 0;
      const penalty = getDiffSettings().cringePenalty;
      confidence -= penalty;
      shakeMeter(confBox);
      showReaction(`💀 Rex: "${rep.rexLine}" (Cringe backfire! Confidence −${penalty})`, 'rose');
    }

    finalizeExchange();
  }

  superBtn.addEventListener('click', () => {
    if (roundLocked || superUsed || totalWitty < 2) return;
    roundLocked = true;
    superUsed = true;
    clearTimers();
    disableReplyButtons();

    const superDmg = 35;
    patience -= superDmg;
    confidence += 10;
    shakeMeter(patBox);
    showReaction(`⚡ COUNTER-QUESTION! Chips asks: "Why is Neon Mirage hiring an owl if your own retention is leaking?!" — Rex stammers! (Patience −${superDmg}, Confidence +10)`, 'amber');
    finalizeExchange();
  });

  function disableReplyButtons() {
    repliesGrid.querySelectorAll('button').forEach(b => {
      b.disabled = true;
      b.classList.add('opacity-50', 'cursor-not-allowed');
    });
    superBtn.disabled = true;
  }

  function showReaction(msg, tone) {
    const styles = {
      cyan: 'bg-cyan-950/60 border-cyan-500/40 text-cyan-200',
      emerald: 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200',
      rose: 'bg-rose-950/60 border-rose-500/40 text-rose-200',
      amber: 'bg-amber-950/60 border-amber-500/40 text-amber-200'
    };
    reactionBox.className = `rounded-2xl px-4 py-3 text-sm font-medium border ${styles[tone] || styles.cyan}`;
    reactionBox.textContent = msg;
    reactionBox.classList.remove('hidden');
  }

  function finalizeExchange() {
    updateMeters();
    if (patience <= 0) {
      setTimeout(() => showEndScreen(true), 700);
    } else if (confidence <= 0) {
      setTimeout(() => showEndScreen(false), 700);
    } else {
      roundIndex++;
      nextBtn.classList.remove('hidden');
    }
  }

  function showEndScreen(won) {
    clearTimers();
    battleStage.classList.add('hidden');
    endScreen.classList.remove('hidden');

    const emojiEl = document.getElementById('iw-end-emoji');
    const titleEl = document.getElementById('iw-end-title');
    const descEl = document.getElementById('iw-end-desc');
    const rewardNote = document.getElementById('iw-end-reward-note');

    if (won) {
      record.wins++;
      record.hiredUnlocked = true;
      saveRecord();
      emojiEl.textContent = '👑🦉';
      titleEl.textContent = "YOU'RE HIRED!";
      titleEl.className = 'font-display text-2xl sm:text-3xl font-bold text-amber-300';
      descEl.textContent = 'Rex "The Shark" Ledger threw his clipboard in awe. Chips conquered Neon Mirage—and brought the CEO Crown back home to Fest Casino Night!';
      rewardNote.classList.remove('hidden');
      if (window.setMascotInterviewMood) {
        window.setMascotInterviewMood('HAPPY', "YOU'RE HIRED! Check out my shiny new CEO crown!");
      }
    } else {
      record.losses++;
      saveRecord();
      emojiEl.textContent = '📄💸';
      titleEl.textContent = "We'll get back to you…";
      titleEl.className = 'font-display text-2xl sm:text-3xl font-bold text-rose-400';
      descEl.textContent = 'Rex slammed the Neon Mirage briefcase shut: "Don\'t call us, we\'ll call a toaster." Dust off those feathers and demand a rematch!';
      rewardNote.classList.add('hidden');
      if (window.setMascotInterviewMood) {
        window.setMascotInterviewMood('ANNOYED', "We'll get back to you?! Oh, I want a rematch RIGHT NOW.");
      }
    }
  }

  startBtn.addEventListener('click', startGame);
  rematchBtn.addEventListener('click', startGame);
  nextBtn.addEventListener('click', loadRound);

  syncRecordUI();
})();

(function () {
  const METRICS_KEY = 'fest_ux_metrics';
  let metrics = { tabViews: 0, ctaClicks: 0, formSubmits: 0, byTab: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(METRICS_KEY) || '{}');
    metrics = {
      tabViews: saved.tabViews || 0,
      ctaClicks: saved.ctaClicks || 0,
      formSubmits: saved.formSubmits || 0,
      byTab: saved.byTab || {}
    };
  } catch (e) {}

  function persistAndRender() {
    try {
      localStorage.setItem(METRICS_KEY, JSON.stringify(metrics));
    } catch (e) {}
    const pill = document.getElementById('ux-telemetry-pill');
    if (pill) {
      const dropCount = 3 + window.FestPlatform.extraTabs.length;
      pill.textContent = `📊 Views: ${metrics.tabViews} • CTAs: ${metrics.ctaClicks} • Drops Active: ${dropCount}`;
    }
  }

  window.FestPlatform = {
    extraTabs: [],
    trackEvent(type, label) {
      if (type === 'tabView') {
        metrics.tabViews++;
        metrics.byTab[label] = (metrics.byTab[label] || 0) + 1;
      } else if (type === 'ctaClick') {
        metrics.ctaClicks++;
      } else if (type === 'formSubmit') {
        metrics.formSubmits++;
      }
      persistAndRender();
    },
    getMetrics() {
      return JSON.parse(JSON.stringify(metrics));
    },
    // Extensible hook so future drops plug straight into nav, main container, and analytics
    registerDrop({ id, label, icon = '✨', accentClass = 'text-amber-300', sectionHtml = '', onActivate = null }) {
      if (!id || document.getElementById(`tab-${id}`)) return;
      const nav = document.getElementById('main-nav');
      const main = document.querySelector('main');
      if (nav) {
        const btn = document.createElement('button');
        btn.dataset.tab = id;
        btn.className = `nav-tab px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 border-transparent ${accentClass} hover:text-white whitespace-nowrap transition`;
        btn.textContent = `${icon} ${label}`;
        btn.onclick = () => window.switchTab(id);
        nav.appendChild(btn);
      }
      if (main && sectionHtml) {
        const sec = document.createElement('section');
        sec.id = `tab-${id}`;
        sec.className = 'hidden space-y-5';
        sec.innerHTML = sectionHtml;
        main.appendChild(sec);
      }
      this.extraTabs.push({ id, label, onActivate });
      persistAndRender();
    }
  };

  // Track primary CTA clicks and registration conversion
  document.addEventListener('click', (e) => {
    const cta = e.target.closest('[data-cta]');
    if (cta) window.FestPlatform.trackEvent('ctaClick', cta.dataset.cta);
  });
  const regForm = document.getElementById('registration-form');
  if (regForm) {
    regForm.addEventListener('submit', () => window.FestPlatform.trackEvent('formSubmit', 'registration'));
  }

  persistAndRender();
})();

(function () {
  const ERA_KEY = 'fest_era';
  const VALID_ERAS = ['1999', '2010', '2077', 'now'];
  const eraButtons = document.querySelectorAll('#era-switcher .era-btn');

  function applyEra(era, announce = false) {
    const chosen = VALID_ERAS.includes(era) ? era : 'now';
    window.FestEra = chosen;

    document.body.classList.remove('era-1999', 'era-2010', 'era-2077');
    if (chosen !== 'now') {
      document.body.classList.add(`era-${chosen}`);
    }

    eraButtons.forEach(btn => {
      const active = btn.dataset.era === chosen;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.classList.toggle('bg-amber-500', active);
      btn.classList.toggle('text-gray-950', active);
      btn.classList.toggle('text-gray-300', !active);
    });

    try {
      localStorage.setItem(ERA_KEY, chosen);
    } catch (e) {}

    if (announce && window.showMascotEraGreeting) {
      window.showMascotEraGreeting(chosen);
    }
  }

  eraButtons.forEach(btn => {
    btn.addEventListener('click', () => applyEra(btn.dataset.era, true));
  });

  let savedEra = 'now';
  try {
    savedEra = localStorage.getItem(ERA_KEY) || 'now';
  } catch (e) {}
  applyEra(savedEra, false);
})();

(function () {
  const feedbackData = `
    III;1796235900;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLW93bC8xMjA=;Used it at 2 AM. It judged me silently. Still useful.
    IV;1795870800;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLW1vbS8xMjA=;My mom found this site. Now she uses it more than me.
    V;1796262600;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLWJvc3MvMTIw;Found what I needed faster than my excuses.
    II;1795967100;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLXNwaW4vMTIw;.won sdneirf tseb era I dna rennips gnidaol ehT
    V;1796112600;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLWVuZW15LzEyMA==;Recommended it to my enemies. Now they're productive.
  `;

  const ROMAN_MAP = { I: 1, II: 2, III: 3, IV: 4, V: 5 };

  function decodeBase64(b64) {
    return atob(b64.trim());
  }

  function reverseString(str) {
    return str.split('').reverse().join('');
  }

  function formatIST(utcSeconds) {
    const date = new Date(Number(utcSeconds) * 1000);
    return date.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short'
    }) + ' IST';
  }

  function getMood(score) {
    if (score >= 4) return { mood: 'HAPPY', emoji: '😊', badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40' };
    if (score >= 3) return { mood: 'NEUTRAL', emoji: '😐', badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/40' };
    return { mood: 'SAD', emoji: '😢', badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/40' };
  }

  function parseFeedback() {
    return feedbackData
      .trim()
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const parts = line.split(';');
        const roman = (parts[0] || '').trim();
        const timestamp = Number((parts[1] || '0').trim());
        const photo = decodeBase64(parts[2] || '');
        let comment = (parts.slice(3).join(';') || '').trim();

        // Row 4 is reversed character-for-character (.won ... ehT)
        if (comment.startsWith('.') && comment.endsWith('ehT')) {
          comment = reverseString(comment);
        }

        const rating = ROMAN_MAP[roman] || 0;
        return {
          id: idx + 1,
          roman,
          rating,
          timestamp,
          dateIST: formatIST(timestamp),
          photo,
          comment
        };
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }

  function renderReviewsSection(syncMascotMood = false) {
    const avgEl = document.getElementById('reviews-average-header');
    const listEl = document.getElementById('reviews-feedback-grid');
    if (!avgEl || !listEl) return;

    const items = parseFeedback();
    const avgNum = items.reduce((sum, item) => sum + item.rating, 0) / items.length;
    const avg = avgNum.toFixed(1);
    const overall = getMood(avgNum);
    const rounded = Math.round(avgNum);
    const pct = Math.round((avgNum / 5) * 100);

    avgEl.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 class="font-display text-2xl sm:text-3xl font-bold text-white">The Feedback Ledger</h2>
          <p class="text-sm text-gray-400 mt-1">Decoded Roman-numeral ratings, IST timestamps, and mascot reactions.</p>
        </div>
        <div class="space-y-1.5 px-4 py-3 rounded-2xl bg-gray-950/80 border border-amber-500/35 min-w-[230px]">
          <div class="flex items-center justify-between gap-3">
            <span class="text-amber-400 text-base tracking-wider">${'★'.repeat(rounded)}${'☆'.repeat(5 - rounded)}</span>
            <span class="font-display font-bold text-base text-white">${avg} / 5</span>
            <span class="px-2 py-0.5 rounded-full text-[11px] font-bold border ${overall.badgeClass}">${overall.emoji} ${overall.mood}</span>
          </div>
          <div class="w-full h-2 rounded-full bg-gray-800 overflow-hidden" role="progressbar" aria-valuenow="${avg}" aria-valuemin="0" aria-valuemax="5">
            <div class="h-full bg-gradient-to-r from-amber-500 to-emerald-400" style="width: ${pct}%"></div>
          </div>
        </div>
      </div>
    `;

    const reactionLines = {
      5: "Mascot: 5 stars! Frame this review on the VIP felt!",
      4: "Mascot: Solid 4 stars—even your mom approves!",
      3: "Mascot: 3 stars at 2 AM? Respect the midnight grind.",
      2: "Mascot: Ouch, 2 stars—we'll grease the loading spinner!",
      1: "Mascot: 1 star?! Who let Rex leave a review?"
    };

    listEl.innerHTML = items.map(item => {
      const itemMood = getMood(item.rating);
      const mascotReact = reactionLines[item.rating] || `Mascot: ${itemMood.mood}!`;
      const commentHtml = item.comment
        ? `<p class="text-sm text-gray-200 leading-relaxed">${item.comment}</p>`
        : `<p class="text-sm text-gray-500 italic">(No written comment — ${item.roman} / 5 rating)</p>`;

      return `
        <article class="surface-card bg-gray-900/95 border border-gray-800 rounded-2xl p-5 flex items-start gap-4 shadow-lg">
          <img src="${item.photo}" alt="Reviewer avatar ${item.id}" width="60" height="60" loading="lazy" class="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-amber-400/50 shrink-0" />
          <div class="flex-1 min-w-0 space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="text-amber-400 text-sm tracking-wider">${'★'.repeat(item.rating)}${'☆'.repeat(5 - item.rating)}</span>
                <span class="text-xs font-bold text-gray-400">(${item.roman})</span>
              </div>
              <span class="text-xs text-gray-400">${item.dateIST}</span>
            </div>
            ${commentHtml}
            <div class="pt-1 flex flex-wrap items-center gap-2">
              <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${itemMood.badgeClass}">
                ${itemMood.emoji} ${itemMood.mood}
              </span>
              <span class="text-xs text-amber-300/90 font-medium">${mascotReact}</span>
            </div>
          </div>
        </article>
      `;
    }).join('');

    if (syncMascotMood && window.setMascotInterviewMood) {
      const moodMsg = overall.mood === 'HAPPY'
        ? `Averaging ${avg}/5 stars—I'm beaming!`
        : overall.mood === 'NEUTRAL'
          ? `Reading the Feedback Ledger: ${avg}/5 average—feeling NEUTRAL!`
          : `Oof, ${avg}/5 average… time to win players back.`;
      window.setMascotInterviewMood(overall.mood, moodMsg);
    }
  }

  if (window.FestPlatform) {
    window.FestPlatform.registerDrop({
      id: 'reviews',
      label: 'Reviews',
      icon: '⭐',
      accentClass: 'text-amber-300',
      sectionHtml: `
        <div class="space-y-5">
          <div id="reviews-average-header" class="surface-card bg-gray-900/90 border border-gray-800 rounded-3xl p-5 sm:p-6"></div>
          <div id="reviews-feedback-grid" class="grid grid-cols-1 md:grid-cols-2 gap-4"></div>
        </div>
      `,
      onActivate: () => renderReviewsSection(true)
    });
    renderReviewsSection(false);
  }
})();

(function () {
  const SABOTAGE_DELAY_MS = 35000; // 35s loading/wait sequence (within 30-60s)
  const SECRET_WORD = 'FREE';
  let sabotageActive = false;
  let rescuedOnce = false;
  let typedBuffer = '';
  let pleaInterval = null;

  function triggerSabotage() {
    if (sabotageActive || rescuedOnce) return;
    const bouncerOpen = !document.getElementById('bouncer-gate-modal')?.classList.contains('hidden');
    const regOpen = !document.getElementById('registration-modal')?.classList.contains('hidden');
    if (bouncerOpen || regOpen) {
      // Wait until the user finishes onboarding modals before sabotaging the floor
      setTimeout(triggerSabotage, 5000);
      return;
    }
    sabotageActive = true;
    document.body.classList.remove('rescuing');
    document.body.classList.add('sabotaged');

    if (window.setMascotInterviewMood) {
      window.setMascotInterviewMood(
        'SCARED',
        "HELP! Rex locked me in a jar! Psst—type 'FREE' or click the tiny 🔑 key on his banner!"
      );
    }

    // Repeat subtle plea hint every 7 seconds while trapped
    clearInterval(pleaInterval);
    pleaInterval = setInterval(() => {
      if (!sabotageActive) {
        clearInterval(pleaInterval);
        return;
      }
      if (window.setMascotInterviewMood) {
        window.setMascotInterviewMood(
          'SCARED',
          "Still trapped! Type 'FREE' on your keyboard or click the tiny 🔑 key!"
        );
      }
    }, 7000);
  }

  function triggerRescue() {
    if (!sabotageActive) return;
    sabotageActive = false;
    rescuedOnce = true;
    clearInterval(pleaInterval);

    // Play destruction keyframes in reverse
    document.body.classList.remove('sabotaged');
    document.body.classList.add('rescuing');

    setTimeout(() => {
      document.body.classList.remove('rescuing');
      if (window.setMascotInterviewMood) {
        window.setMascotInterviewMood('HAPPY', "FREEDOM! Everything's back to normal—take that, Rex!");
      }
    }, 1450);
  }

  // Secret Click Spot
  const secretSpot = document.getElementById('secret-rescue-spot');
  if (secretSpot) {
    secretSpot.addEventListener('click', triggerRescue);
  }

  // Secret Word Listener ("FREE")
  document.addEventListener('keydown', (e) => {
    if (!sabotageActive) return;
    if (e.key && e.key.length === 1) {
      typedBuffer = (typedBuffer + e.key.toUpperCase()).slice(-SECRET_WORD.length);
      if (typedBuffer === SECRET_WORD) {
        triggerRescue();
      }
    }
  });

  // Start the 35-second sequence after page load
  window.addEventListener('load', () => {
    setTimeout(triggerSabotage, SABOTAGE_DELAY_MS);
  });
})();

(function () {
  const gateModal = document.getElementById('bouncer-gate-modal');
  const BOUNCER_SESSION_KEY = 'fest_bouncer_passed';
  try {
    if (sessionStorage.getItem(BOUNCER_SESSION_KEY) === 'true' && gateModal) {
      gateModal.classList.add('hidden');
    }
  } catch (e) {}
  window.openBouncerGate = function() {
    if (!gateModal) return;
    gateModal.classList.remove('hidden');
    if (inputEl) { inputEl.disabled = false; inputEl.value = ''; inputEl.focus(); }
    if (submitBtn) submitBtn.disabled = false;
  };
  const replayBouncerBtn = document.getElementById('replay-bouncer-btn');
  if (replayBouncerBtn) replayBouncerBtn.addEventListener('click', window.openBouncerGate);
  const riddleEl = document.getElementById('bouncer-riddle-text');
  const feedbackEl = document.getElementById('bouncer-feedback');
  const formEl = document.getElementById('bouncer-form');
  const inputEl = document.getElementById('bouncer-answer');
  const submitBtn = document.getElementById('bouncer-submit-btn');
  const attemptsEl = document.getElementById('bouncer-attempts-text');
  const lockoutEl = document.getElementById('bouncer-lockout-timer');

  const RIDDLES = [
    {
      question: "You get 1,000 of me for free when you join Fest Casino Night, and you can't spend me at a coffee shop. What am I?",
      hint: "Hint: Round play tokens you stack on the felt (starts with C).",
      answers: ['chips', 'chip', 'fest chips', 'play chips']
    },
    {
      question: "I have 52 faces, no mouth, and I'm dealt on emerald felt in Blackjack 21 and Hi-Lo Streak. What am I?",
      hint: "Hint: Aces, Kings, Queens, and Jacks live inside me.",
      answers: ['cards', 'card', 'deck', 'deck of cards', 'playing cards']
    },
    {
      question: "I spin numbers 0 to 36 in red, black, and green at Table 3, and I never get dizzy. What am I?",
      hint: "Hint: It's Table 3's spinning casino wheel.",
      answers: ['roulette', 'roulette wheel', 'wheel']
    },
    {
      question: "We roll in pairs at Table 2 where Under 7, Exact 7, and Over 7 decide the payout. What are we?",
      hint: "Hint: Two 6-sided cubes with pips.",
      answers: ['dice', 'die', 'two dice']
    }
  ];

  const REJECTIONS = [
    "Nice try, but that answer is as lost as my keys!",
    "Close, but no cigar! Try again!",
    "Not quite! Maybe a little more brain power next time!"
  ];

  const chosenRiddle = RIDDLES[Math.floor(Math.random() * RIDDLES.length)];
  riddleEl.textContent = chosenRiddle.question;

  let wrongAttempts = 0;
  let lockoutInterval = null;
  let isLockedOut = false;

  function normalizeAnswer(raw) {
    return raw
      .toLowerCase()
      .trim()
      .replace(/^(a|an|the)\s+/i, '')
      .replace(/[^\w\s]/g, '')
      .trim();
  }

  function showBouncerFeedback(text, tone) {
    const classes = tone === 'success'
      ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
      : 'bg-rose-950/70 border-rose-500/50 text-rose-300';
    feedbackEl.className = `rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold border ${classes}`;
    feedbackEl.textContent = text;
    feedbackEl.classList.remove('hidden');
  }

  function startLockout() {
    isLockedOut = true;
    let secondsLeft = 15;
    inputEl.disabled = true;
    submitBtn.disabled = true;
    submitBtn.classList.add('opacity-50', 'cursor-not-allowed');
    lockoutEl.classList.remove('hidden');
    lockoutEl.textContent = `Locked out: ${secondsLeft}s`;

    clearInterval(lockoutInterval);
    lockoutInterval = setInterval(() => {
      secondsLeft--;
      if (secondsLeft <= 0) {
        clearInterval(lockoutInterval);
        isLockedOut = false;
        wrongAttempts = 0;
        attemptsEl.textContent = 'Wrong attempts: 0 / 3';
        lockoutEl.classList.add('hidden');
        inputEl.disabled = false;
        submitBtn.disabled = false;
        submitBtn.classList.remove('opacity-50', 'cursor-not-allowed');
        showBouncerFeedback('Lockout over! Give it another shot.', 'error');
        inputEl.focus();
      } else {
        lockoutEl.textContent = `Locked out: ${secondsLeft}s`;
      }
    }, 1000);
  }

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    if (isLockedOut) return;

    const cleaned = normalizeAnswer(inputEl.value);
    if (!cleaned) return;

      if (chosenRiddle.answers.includes(cleaned)) {
      const welcomeMsg = "Welcome! You’ve got the brains to enter.";
      showBouncerFeedback(welcomeMsg, 'success');
      if (window.FestAudio) window.FestAudio.play('win');
      if (window.setMascotInterviewMood) {
        window.setMascotInterviewMood('HAPPY', welcomeMsg);
      }
      inputEl.disabled = true;
      submitBtn.disabled = true;
      try { sessionStorage.setItem(BOUNCER_SESSION_KEY, 'true'); } catch (e) {}
      setTimeout(() => {
        gateModal.classList.add('hidden');
      }, 850);
    } else {
      wrongAttempts++;
      attemptsEl.textContent = `Wrong attempts: ${wrongAttempts} / 3`;
      document.querySelectorAll('#bouncer-strike-dots .strike-dot').forEach((dot, idx) => {
        const lit = idx < wrongAttempts;
        dot.classList.toggle('bg-rose-500', lit);
        dot.classList.toggle('border-rose-300', lit);
        dot.classList.toggle('bg-gray-700', !lit);
      });
      const hintEl = document.getElementById('bouncer-hint-text');
      if (hintEl && chosenRiddle.hint) {
        hintEl.textContent = chosenRiddle.hint;
        hintEl.classList.remove('hidden');
      }
      if (window.FestAudio) window.FestAudio.play('error');
      const rejection = REJECTIONS[(wrongAttempts - 1) % REJECTIONS.length];
      showBouncerFeedback(rejection, 'error');
      if (window.setMascotInterviewMood) {
        window.setMascotInterviewMood('ANNOYED', rejection);
      }
      inputEl.value = '';
      inputEl.focus();

      if (wrongAttempts >= 3) {
        startLockout();
      }
    }
  });
})();

(function () {
  if (!window.FestPlatform) return;

  window.FestPlatform.registerDrop({
    id: 'roastform',
    label: 'Roast My Form',
    icon: '🔥',
    accentClass: 'text-purple-300',
    sectionHtml: `
      <div class="surface-card bg-gray-900/95 border border-purple-500/35 rounded-3xl p-6 sm:p-8 max-w-2xl mx-auto space-y-5 shadow-xl">
        <div>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-400/40 text-purple-300 text-[11px] font-bold uppercase tracking-wider mb-2">
            😏 Mascot Input Validator
          </span>
          <h2 class="font-display text-2xl sm:text-3xl font-bold text-white">VIP Lounge RSVP — Roast My Form</h2>
          <p class="text-sm text-gray-400 mt-1">
            Try submitting bad inputs and watch the mascot turn <span class="text-purple-300 font-semibold">SMUG</span> and roast your mistakes with a fix!
          </p>
        </div>

        <div id="roast-status-banner" class="hidden rounded-2xl px-4 py-3 text-sm font-semibold border"></div>

        <form id="roast-rsvp-form" novalidate class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="rf-alias" class="block text-xs font-semibold text-gray-300 mb-1.5">VIP Alias (3–16 chars)</label>
              <input id="rf-alias" type="text" placeholder="e.g., HighRoller99" class="rf-input w-full px-3.5 py-2.5 rounded-xl bg-gray-950 border border-gray-700 text-white text-sm focus:outline-none focus:border-purple-400 transition" />
            </div>
            <div>
              <label for="rf-email" class="block text-xs font-semibold text-gray-300 mb-1.5">Email Address</label>
              <input id="rf-email" type="email" placeholder="name@example.com" class="rf-input w-full px-3.5 py-2.5 rounded-xl bg-gray-950 border border-gray-700 text-white text-sm focus:outline-none focus:border-purple-400 transition" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="rf-phone" class="block text-xs font-semibold text-gray-300 mb-1.5">Phone Number (10+ digits)</label>
              <input id="rf-phone" type="tel" placeholder="+1 555-234-5678" class="rf-input w-full px-3.5 py-2.5 rounded-xl bg-gray-950 border border-gray-700 text-white text-sm focus:outline-none focus:border-purple-400 transition" />
            </div>
            <div>
              <label for="rf-bet" class="block text-xs font-semibold text-gray-300 mb-1.5">Lucky Chip Bet (10–1000)</label>
              <input id="rf-bet" type="number" placeholder="250" class="rf-input w-full px-3.5 py-2.5 rounded-xl bg-gray-950 border border-gray-700 text-white text-sm focus:outline-none focus:border-purple-400 transition" />
            </div>
          </div>

          <div>
            <label for="rf-date" class="block text-xs font-semibold text-gray-300 mb-1.5">VIP Table Date (Today or Future)</label>
            <input id="rf-date" type="date" class="rf-input w-full px-3.5 py-2.5 rounded-xl bg-gray-950 border border-gray-700 text-white text-sm focus:outline-none focus:border-purple-400 transition" />
          </div>

          <button type="submit" class="btn-primary w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 via-fuchsia-500 to-amber-500 text-white font-display font-bold text-sm sm:text-base shadow-lg">
            🔥 Submit &amp; Risk the Roast
          </button>
        </form>
      </div>
    `
  });

  const form = document.getElementById('roast-rsvp-form');
  const banner = document.getElementById('roast-status-banner');
  if (!form || !banner) return;

  function clearFieldHighlights() {
    form.querySelectorAll('.rf-input').forEach(el => {
      el.classList.remove('border-rose-500', 'ring-1', 'ring-rose-500/40');
    });
  }

  function failWithRoast(inputEl, message) {
    clearFieldHighlights();
    if (inputEl) {
      inputEl.classList.add('border-rose-500', 'ring-1', 'ring-rose-500/40');
      inputEl.focus();
    }
    banner.className = 'rounded-2xl px-4 py-3 text-sm font-semibold border bg-purple-950/70 border-purple-400/50 text-purple-200';
    banner.textContent = `😏 ${message}`;
    banner.classList.remove('hidden');

    if (window.setMascotInterviewMood) {
      window.setMascotInterviewMood('SMUG', message);
    }
  }

  function validateFormInOrder() {
    const aliasEl = document.getElementById('rf-alias');
    const emailEl = document.getElementById('rf-email');
    const phoneEl = document.getElementById('rf-phone');
    const betEl = document.getElementById('rf-bet');
    const dateEl = document.getElementById('rf-date');

    const fields = [aliasEl, emailEl, phoneEl, betEl, dateEl];

    // 1. Check for empty fields
    for (const el of fields) {
      if (!el.value.trim()) {
        return failWithRoast(el, "Oops! This field is as empty as your weekend plans. Please fill it in!");
      }
    }

    // 2. Check for too short or too long (VIP Alias: 3 to 16 characters)
    const alias = aliasEl.value.trim();
    if (alias.length < 3) {
      return failWithRoast(aliasEl, "That’s shorter than a TikTok video! Try again with at least 3 characters!");
    }
    if (alias.length > 16) {
      return failWithRoast(aliasEl, "That’s a novel, not a response! Keep your alias under 16 characters, please!");
    }

    // 3. Validate formats for email and phone numbers
    const email = emailEl.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return failWithRoast(emailEl, "That’s not an email, that’s a cry for help. Try name@example.com.");
    }

    const phone = phoneEl.value.trim();
    const digitsOnly = phone.replace(/\D/g, '');
    if (!/^\+?[\d\s\-()]{10,18}$/.test(phone) || digitsOnly.length < 10) {
      return failWithRoast(phoneEl, "Are you trying to call the moon? Enter a valid 10+ digit phone number!");
    }

    // 4. Check for numeric inputs that are out of range (10 - 1000)
    const bet = Number(betEl.value);
    if (Number.isNaN(bet) || bet < 10 || bet > 1000) {
      return failWithRoast(betEl, "That number is as unrealistic as winning the lottery. Pick a bet between 10 and 1,000!");
    }

    // 5. Validate dates to ensure they are not in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [y, m, d] = dateEl.value.split('-').map(Number);
    const chosenDate = new Date(y, m - 1, d);
    if (chosenDate < today) {
      return failWithRoast(dateEl, "Time travel isn’t real! Please pick today or a date in the future.");
    }

    return true;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (validateFormInOrder() === true) {
      clearFieldHighlights();
      const compliment = "Cleanest form I've seen all night! Zero typos, pure VIP energy—you're on the list!";
      banner.className = 'rounded-2xl px-4 py-3 text-sm font-semibold border bg-emerald-950/70 border-emerald-400/50 text-emerald-200';
      banner.textContent = `✨ ${compliment}`;
      banner.classList.remove('hidden');

      if (window.FestAudio) window.FestAudio.play('win');
      if (window.setMascotInterviewMood) {
        window.setMascotInterviewMood('HAPPY', compliment);
      }
    }
  });
})();

(function () {
  const SFX_KEY = 'fest_sfx_muted';
  const btn = document.getElementById('sfx-toggle-btn');
  let muted = false;
  try { muted = localStorage.getItem(SFX_KEY) === 'true'; } catch (e) {}

  let ctx = null;
  function playTone(freq, dur, type = 'sine', gainVal = 0.08) {
    if (muted) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  window.FestAudio = {
    play(kind) {
      if (kind === 'click') playTone(520, 0.05, 'triangle', 0.04);
      else if (kind === 'error') playTone(180, 0.18, 'sawtooth', 0.07);
      else if (kind === 'win') {
        playTone(587, 0.1, 'sine', 0.08);
        setTimeout(() => playTone(880, 0.18, 'sine', 0.08), 90);
      }
    }
  };

  function syncBtn() {
    if (!btn) return;
    btn.textContent = muted ? '🔇 Muted' : '🔊 SFX';
    btn.setAttribute('aria-pressed', muted ? 'false' : 'true');
    btn.classList.toggle('text-gray-400', muted);
    btn.classList.toggle('text-amber-300', !muted);
  }

  if (btn) {
    btn.addEventListener('click', () => {
      muted = !muted;
      try { localStorage.setItem(SFX_KEY, String(muted)); } catch (e) {}
      syncBtn();
      if (!muted) window.FestAudio.play('click');
    });
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('button') && !e.target.closest('#sfx-toggle-btn')) {
      window.FestAudio.play('click');
    }
  });

  syncBtn();
})();
