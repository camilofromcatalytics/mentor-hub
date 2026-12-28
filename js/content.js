/* Sample curriculum. Titles and steps are illustrative, not HealthCorps' own. */
const ACTIVITIES = [
  { id: "a1", t: "Screen-time swap", mins: 20, tags: ["Indoors", "No supplies"], line: "Students trade one late-night screen habit for something that helps them sleep.",
    sup: [], steps: ["Ask who used a phone in bed last night. Raise your own hand first.", "In pairs, name one thing the phone replaces: sleep, talking, homework.", "Each student picks one swap for this week and says it out loud.", "Close by asking two students to share their swap."], alt: "Works as written in any room. Outside, do the pair talk as a walking lap." },
  { id: "a2", t: "Wind-down plan", mins: 25, tags: ["Indoors"], line: "A one-page bedtime routine each student builds for themselves.",
    sup: [["Index cards", 25, 4], ["Markers, set of 12", 2, 9]], steps: ["Show your own routine, including the part you skip.", "Hand out cards. Students write three steps for the last hour before bed.", "Swap cards with a partner who asks: would you really do this?", "Students take the card home."], alt: "No cards? Students write it in their phone notes or on scrap paper." },
  { id: "a3", t: "Stress signals map", mins: 25, tags: ["Indoors"], line: "Students mark where stress shows up in the body, then match it to something that helps.",
    sup: [["Poster paper, pad", 1, 14], ["Markers, set of 12", 2, 9], ["Sticky notes, pack", 2, 5]], steps: ["Draw a body outline on poster paper.", "Students add sticky notes where they feel stress. No names on notes.", "Group the notes and read out the patterns.", "For each cluster, ask: what has helped you with this before?"], alt: "Small room: use a desk-size sheet per group of five." },
  { id: "a4", t: "Box breathing relay", mins: 15, tags: ["Indoors", "No supplies", "High energy"], line: "A quick active game that ends with everyone practicing one breathing technique.",
    sup: [], steps: ["Split into teams of four, one student in each corner.", "Students move to the next corner on each count of four: in, hold, out, hold.", "Speed up for one round, then slow right down.", "Ask: when this week could you use the slow version?"], alt: "Rainy day pick. Fits a hallway or a cleared classroom." },
  { id: "a5", t: "The pressure cooker", mins: 30, tags: ["Indoors"], line: "Teams handle a week of deadlines, family and friends, then talk about what they dropped.",
    sup: [["Scenario cards, printed", 6, 0], ["Timer", 1, 8]], steps: ["Give each team a set of scenario cards.", "Teams have eight minutes to decide what to do, delay or drop.", "Add one surprise card halfway through.", "Ask each team what they dropped, and who could have helped."], alt: "No printed cards? Read the scenarios aloud from this page." },
  { id: "a6", t: "Calm kit", mins: 25, tags: ["Indoors"], line: "Students put together a small kit for a hard day.",
    sup: [["Zip bags, box", 1, 6], ["Index cards", 25, 4], ["Stress balls", 25, 28]], steps: ["Show an example kit and explain one item.", "Students choose three items and write why on a card.", "Pairs share when they would use it.", "Point out the school counselor's name and room."], alt: "Without supplies, make a written list of five things that help." },
  { id: "a7", t: "Snack label showdown", mins: 25, tags: ["Indoors"], line: "Teams guess which snack has the most sugar, then check the label.",
    sup: [["Assorted snacks with labels", 6, 24]], steps: ["Line up six snacks. Teams rank them by sugar.", "Read the labels aloud and reveal the order.", "Ask what surprised them.", "Each student names one swap they would really make."], alt: "No snacks allowed on site? Use photos of labels from this page." },
  { id: "a8", t: "Strawberry salsa", mins: 35, tags: ["Indoors"], line: "A no-cook recipe students make and taste together.",
    sup: [["Strawberries, 2 lb", 3, 18], ["Limes and cilantro", 1, 7], ["Tortilla chips", 3, 10], ["Plastic knives and bowls", 1, 12]], steps: ["Check allergies with the school contact before the session.", "Everyone washes hands. Set up four prep stations.", "Dice, mix and taste, adjusting the lime.", "While eating, ask what else they could make without a stove."], alt: "No food allowed? Run Snack label showdown instead." },
  { id: "a9", t: "Four corners fitness", mins: 20, tags: ["High energy", "No supplies"], line: "Each corner is a different movement. Students choose where to go.",
    sup: [], steps: ["Name a movement for each corner, including one low-impact choice.", "Play music and have students rotate every minute.", "Students invent the movement for the last round.", "Ask which one they would do at home."], alt: "Rainy day pick. In a small room, students stay put and you call the corner." },
  { id: "a10", t: "Gratitude postcards", mins: 20, tags: ["Indoors"], line: "Students write a thank-you to someone who helped them this semester.",
    sup: [["Blank postcards", 25, 11], ["Pens, box", 1, 6]], steps: ["Share who you would write to and why.", "Students write to one person at school or home.", "Anyone who wants to reads one line aloud.", "Offer to deliver the ones for school staff."], alt: "Without cards, students send a text or write on paper." },
];
const MONTHS = [
  { id: "sep", name: "September", theme: "Sleep and screens", ready: true, sessions: [["Why sleep matters", ["a1"]], ["Your wind-down", ["a2"]], ["Moving more", ["a9"]], ["Check in and reset", ["a1", "a9"]]] },
  { id: "oct", name: "October", theme: "Stress and coping", ready: true, sessions: [["What stress feels like", ["a3", "a4"]], ["Under pressure", ["a5"]], ["Tools that work", ["a6", "a4"]], ["Asking for help", ["a3"]]] },
  { id: "nov", name: "November", theme: "Food you can make", ready: true, sessions: [["Reading a label", ["a7"]], ["No-stove cooking", ["a8"]], ["Eating together", ["a8"]], ["Giving thanks", ["a10"]]] },
  { id: "dec", name: "December", theme: "Looking back, planning ahead", ready: false, sessions: [] },
];
const VIDEOS = [
  { id: "v1", m: "oct", t: "How to run October's sessions", len: "6:10", lines: [["0:20", "This month is about noticing stress early, before it turns into a bad day."], ["2:05", "If a student shares something serious, thank them, stay calm, and follow the disclosure steps."], ["4:40", "The breathing relay is your backup when the room is restless."]] },
  { id: "v2", m: "oct", t: "Stress signals map, demonstrated", len: "3:45", lines: [["0:15", "Remind students not to put names on the sticky notes."], ["1:50", "Read out patterns, never a single student's note."]] },
  { id: "v3", m: "nov", t: "How to run November's sessions", len: "5:30", lines: [["0:30", "Ask about allergies a week ahead, not on the day."], ["3:10", "If food isn't allowed on site, switch to the label activity."]] },
  { id: "v4", m: "sep", t: "How to run September's sessions", len: "5:05", lines: [["0:25", "Go first. Students share more when you share your own screen habits."]] },
];
const FAQS = [
  ["What do I do if a student tells me something serious?", "Stay calm, thank them for telling you, and don't promise to keep it secret. Tell the school contact before you leave the building, then call your program manager the same day."],
  ["My school closed today. Do I still send a report?", "No. When a manager marks the closure, the session is removed from your list."],
  ["How do I get supplies?", "Open Supplies and start from the activity you're teaching. The list fills in for you to edit."],
  ["When is my session report due?", "Within two days of the session. The day-of text has a link straight to it."],
  ["Can I post photos of students myself?", "No. Add photos to your session report. They are only used if the school has a signed media release."],
  ["What if I can't make a session?", "Open the session and choose I can't make it. Your manager and co-mentor are told right away."],
  ["When do stipends go out?", "After month end, once your reports for that month are in and your manager has approved it."],
  ["Phones aren't allowed in my classroom. How do I report?", "Take notes on paper and report later. On a laptop you can do several sessions at once."],
];
const MODULES = [["lm1", "Welcome to HealthCorps", 15], ["lm2", "Working with teens", 25], ["lm3", "Mandated reporting", 40], ["lm4", "Leading a session", 30], ["lm5", "Boundaries and safety", 25], ["lm6", "Logging your work", 10]];
const activity = (id) => ACTIVITIES.find((a) => a.id === id);
const month = (id) => MONTHS.find((m) => m.id === id);
const supplyCost = (a) => a.sup.reduce((n, s) => n + s[2], 0);
