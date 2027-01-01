import {placementExpression,houseExpression} from './placement-expression.js';

// Original Western natal editorial voice. Each planet/sign entry has a distinct
// strength and tension. The house is included only when the caller has verified
// it from calculated chart facts. No relationship, dignity or event is invented.
const signs=["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];
const planetThemes={
  "Sun": [
    "your creative will and sense of purpose",
    "what you choose to bring into the world"
  ],
  "Moon": [
    "your emotional needs and instinct for belonging",
    "how you experience care and security"
  ],
  "Mercury": [
    "your intellect, curiosity and communication",
    "the way you make sense of experience"
  ],
  "Venus": [
    "your affection, taste and sense of value",
    "what draws you into connection"
  ],
  "Mars": [
    "your initiative, ambition and willingness to meet a challenge",
    "the way you put your will into motion"
  ],
  "Jupiter": [
    "your appetite for growth, meaning and opportunity",
    "what broadens your sense of possibility"
  ],
  "Saturn": [
    "your capacity for responsibility, boundaries and sustained achievement",
    "the commitments you can build over time"
  ],
  "Uranus": [
    "your impulse toward freedom, innovation and change",
    "where you challenge an inherited arrangement"
  ],
  "Neptune": [
    "your imagination, ideals and sensitivity",
    "the meaning you perceive beneath ordinary experience"
  ],
  "Pluto": [
    "your relationship with power, transformation and renewal",
    "what compels you to reconsider the terms of an experience"
  ]
};
const houseThemes=[
  [
    "first",
    "identity, initiative and the way you meet the world",
    "An unfamiliar situation or first impression",
    "The opportunity here lies in shaping an approach that remains yours without narrowing what other people are free to bring."
  ],
  [
    "second",
    "money, possessions, self-worth and the resources you cultivate",
    "A choice about spending, keeping or investing a resource",
    "The emphasis is on the relationship between what you value and what you actually sustain; possessions or income are not a measure of personal worth."
  ],
  [
    "third",
    "everyday learning, communication, siblings and your local world",
    "A conversation, a letter or a practical learning experience",
    "Ideas become useful here when they can travel between your own experience and someone else's."
  ],
  [
    "fourth",
    "home, roots, family life and private security",
    "A decision about your home, a family custom or a private routine",
    "A sense of continuity can be something you actively develop rather than something you are required to inherit."
  ],
  [
    "fifth",
    "creativity, play, pleasure and personal expression",
    "A creative project, a playful risk or sharing something you made",
    "The opportunity is to let what gives you joy become visible without needing an audience to validate it."
  ],
  [
    "sixth",
    "daily work, routines, service and the habits that sustain your life",
    "A recurring task that needs a more workable rhythm",
    "Progress here is often tangible through the quality of an ordinary day rather than a dramatic accomplishment."
  ],
  [
    "seventh",
    "committed partnerships, close relationships and negotiated agreements",
    "A decision two people need to make together",
    "An agreement can become more meaningful when it makes room for each person's distinct needs."
  ],
  [
    "eighth",
    "trust, shared resources, vulnerability and transformative commitments",
    "A choice involving something you share or entrust to another person",
    "Clarity about obligations and consent can make depth and trust more sustainable than attempts to control uncertainty."
  ],
  [
    "ninth",
    "higher learning, travel, beliefs and the search for a larger perspective",
    "An encounter with a new philosophy, unfamiliar place or challenging idea",
    "The most useful expansion leaves room for both conviction and the possibility that a view may change."
  ],
  [
    "tenth",
    "career, public responsibilities, reputation and long-range direction",
    "A visible responsibility or a decision about the work you want to be known for",
    "A public role can become an expression of your own priorities, rather than a title that defines your worth."
  ],
  [
    "eleventh",
    "friendships, alliances, shared ambitions and gains through collective effort",
    "A shared project, a friendship or an opportunity through a network",
    "Networks, supporters and collaboration may create openings, including material opportunities, when the benefits and recognition are mutual."
  ],
  [
    "twelfth",
    "solitude, private reflection, imagination and what happens away from public view",
    "Time spent away from public expectations or working on something quietly",
    "Private experience can have its own significance even when no other person sees the effort or understands its language."
  ]
];
const planetSignVoice={
  "Sun": [
    "Identity develops when you take the initiative rather than wait to be appointed. Courage can become impatience with people who need a different pace.",
    "You may measure a life by what you have patiently built and what endures. Stability becomes a limitation when preserving a familiar identity matters more than growth.",
    "You can discover who you are by trying on ideas and explaining your own point of view. Variety becomes scattering when every new possibility displaces the last.",
    "Purpose may grow from protecting what feels like home or caring for the people who matter. Loyalty can make an inherited identity harder to examine.",
    "Creative self-expression can become a source of vitality, especially when an idea carries your unmistakable signature. Recognition can become too important when it substitutes for the pleasure of creating.",
    "Purpose can take shape through improving something real, one meaningful detail at a time. The need to improve can turn inward as an unforgiving standard.",
    "You may find your sense of direction in dialogue, fairness and the ability to bring different tastes together. Approval can obscure the preferences that are actually yours.",
    "Identity may be strengthened by confronting difficult truths and deciding what deserves renewal. The search for depth can make ordinary uncertainty feel untrustworthy.",
    "A larger question or horizon can give your choices a compelling direction. The excitement of a new conviction can outrun the details that would make it workable.",
    "Your identity may become solid through responsibility, achievement and the quiet authority of earned competence. A demanding standard can make your worth seem inseparable from what you accomplish.",
    "A willingness to imagine a different way of living can clarify what you stand for. Independence can harden into reflexive separation from people whose approach is conventional.",
    "You may recognize yourself in imagination, compassion and experiences that resist easy definition. Adaptability can become self-effacement when choosing a direction feels too final."
  ],
  "Moon": [
    "Feeling often becomes clear when you can do something about it. A quick emotional response may mask the more vulnerable need beneath it.",
    "Security may come through familiar rhythms, physical comfort and relationships you can rely on. A settled routine can become difficult to leave even after it stops serving you.",
    "You may find emotional relief through conversation, humor or gathering more information. Thinking a feeling through can sometimes replace actually experiencing it.",
    "Familiar people, customs and private places can carry a deep sense of emotional continuity. The urge to protect what matters can make change feel like loss before it has happened.",
    "Warmth, creative play and wholehearted affection can make emotional life feel vivid. A need for acknowledgment can make neutral feedback feel unexpectedly personal.",
    "Small acts of practical care and habits that bring order can be deeply reassuring. The wish to make everything right can become restless self-monitoring.",
    "A respectful atmosphere and reciprocal consideration may be particularly calming. Keeping the peace can sometimes mean postponing your own emotional honesty.",
    "You may value trust that is demonstrated rather than announced, and take feelings seriously once you let them in. A genuine need for privacy can become defensiveness when vulnerability feels risky.",
    "Space, perspective and discovery can help lift an emotion out of its immediate circumstances. Moving on too rapidly can make it harder to recognize what still hurts.",
    "Emotional dependability may come through competence, commitment and standing by the people who count on you. Self-control can make a legitimate need for comfort difficult to acknowledge.",
    "You may need room to think and feel independently while still belonging to a community. Distance can feel protective from within but puzzling to someone expecting a response.",
    "Imagination, music and gentle company may help feelings acquire a meaningful shape. Receptivity can blur the boundary between your own feelings and the mood around you."
  ],
  "Mercury": [
    "You may think by testing a proposition immediately and responding with directness. Speed can produce clarity, but it can also make a first impression feel more certain than it is.",
    "A deliberate, concrete approach can turn information into knowledge you can trust and use. A settled opinion may become harder to revise once it feels familiar.",
    "Connecting ideas across conversations and subjects can make learning particularly enlivening. The pleasure of discovering alternatives can compete with depth and follow-through.",
    "Memory, context and the emotional tone of a conversation may shape what you understand. A thought can be influenced by an old feeling that no longer fits the present.",
    "Ideas may come alive when they can be narrated, demonstrated or presented with personality. A compelling delivery can sometimes make a conclusion feel stronger than its evidence.",
    "You can gain clarity by noticing particulars, comparing details and refining a process. Scrutiny can become an obstacle if every imperfect answer is treated as unacceptable.",
    "You may use comparison and the ability to articulate both sides of an issue to reach a more balanced judgment. Considering every perspective can delay a necessary decision.",
    "You may be drawn toward the unspoken premise, the hidden motive or the difficult question. Insight deepens with evidence; suspicion can emerge when an unanswered question becomes a conclusion.",
    "Patterns and principles may be more memorable than isolated facts, creating a broad, exploratory intelligence. An attractive theory can tempt you to skip qualifications.",
    "You may prefer ideas that survive practical scrutiny and lend themselves to a clear plan. An insistence on usefulness can crowd out questions whose value is not immediate.",
    "Unexpected connections and an ability to question received assumptions may make your thinking original. An unconventional premise still needs the same scrutiny as a familiar one.",
    "Images, associations and stories may reveal meanings that linear explanation misses. An image can illuminate a connection without establishing the facts behind it."
  ],
  "Venus": [
    "Affection and aesthetic preference may emerge through spontaneity, honesty and the excitement of a new beginning. Impatience can make an ordinary slower rhythm seem like indifference.",
    "Beauty, affection and values may become especially real through steady attention and tangible experience. Comfort can become possessiveness if preserving it takes precedence over freedom.",
    "You may be drawn to lively exchange, variety and the pleasure of sharing discoveries. Curiosity can make sustained intimacy feel less appealing when novelty fades.",
    "Care, memory and a feeling of belonging may give affection its deepest meaning. A wish to preserve closeness can make an honest difference feel like rejection.",
    "Affection may be most expressive when it is wholehearted, generous and creatively visible. A desire to be valued can become dependent on how clearly others display their appreciation.",
    "You may express love and discrimination through attentive, useful gestures and fine distinctions of taste. High standards can turn appreciation into continual correction.",
    "The grace of reciprocity and the search for mutual pleasure can make relationships and aesthetics a creative art. Harmony may become superficial if it requires an unspoken sacrifice.",
    "Trust, candor and meaningful commitments may matter more than a pleasant surface. Intensity can become a wish to test devotion or control what cannot be guaranteed.",
    "You may find beauty in discovery and connection in freely shared experiences. The pleasure of possibility can lead you to underestimate the value of continuity.",
    "Loyalty, thoughtful investment and respect built over time may carry more weight than an impressive first gesture. Affection can become overly conditional on achievement or reliability.",
    "You may value friendship, equality and the freedom to appreciate someone without imposing a conventional role. Independence can make emotional reassurance seem less necessary than it is.",
    "Imagination, tenderness and the beauty of subtle gestures may give affection a rich inner life. An ideal can become so compelling that it obscures another person's actual needs."
  ],
  "Mars": [
    "Your drive may be most direct when a challenge is immediate and success requires a decisive first move. Bold action becomes counterproductive when hesitation in others is treated as resistance.",
    "Persistence can give your effort a remarkable continuity once you decide what deserves it. The same endurance can harden into a contest of wills when circumstances call for flexibility.",
    "You may meet obstacles with ingenuity, argument and a willingness to test several approaches. Quick exchanges can become quarrels when a sharp reply substitutes for listening.",
    "Energy may gather most readily around protection, care and a cause that has emotional meaning. Defending what matters can become indirect or reactive if the underlying hurt remains unspoken.",
    "You may bring visible courage and wholehearted effort to a challenge that allows you to express a distinctive vision. Pride can turn a disagreement into a contest over recognition rather than the goal itself.",
    "Energy may become particularly useful when you can diagnose a fault and put a practical correction into motion. Frustration can become relentless criticism when a problem resists immediate improvement.",
    "You may assert yourself by clarifying what is fair and negotiating terms that respect both people. Delaying a direct boundary in the name of balance can let frustration accumulate.",
    "Focused determination can sustain an effort through hidden resistance and complex obstacles. A wish to control the outcome can make it difficult to step back when the terms have changed.",
    "You may act courageously when a decision serves a conviction, a larger vision or an unfamiliar challenge. Certainty about the principle can make a different perspective seem like an obstacle.",
    "Ambition may become unusually practical when you turn a challenging goal into a sequence of steps and sustain the effort. An achievement can become so central that rest or other needs appear expendable.",
    "You may gain momentum from improving a system that limits freedom or makes progress unnecessarily difficult. A campaign for change can become resistance to every familiar structure.",
    "Your drive may find its most meaningful form in imagination, empathy or a cause that is difficult to express in ordinary terms. Indirect effort can lose direction when the actual need has not been named."
  ],
  "Jupiter": [
    "Growth may feel most alive when you volunteer for a challenge that expands what you believe you can do. Enthusiasm can make the cost of an undertaking seem smaller than it is.",
    "Patient accumulation of experience and appreciation of practical abundance may guide your sense of opportunity. Confidence can become complacency if the familiar is mistaken for the fullest possibility.",
    "Intellectual adventure can emerge through varied sources, conversation and the discovery of connections. Multiplicity can make every promising idea seem equally worth pursuing.",
    "You may find opportunity in hospitality, emotional generosity and a sense that growth can be shared. Protective generosity can become overextension when caring means promising more than you can sustain.",
    "Encouragement, generous confidence and creative optimism can help a fragile idea gather strength. Faith in an ambitious vision can make the quieter work of validating it seem unimportant.",
    "Growth may arrive through a careful improvement that opens the door to a wider principle. A wish to be useful can make exploration feel justified only when it has an immediate purpose.",
    "You may discover possibilities through partnership, learning from other perspectives and negotiating fairly. Optimism about agreement can overshadow a difference that still needs attention.",
    "Depth, investigation and the courage to encounter uncomfortable subjects may enrich your worldview. Conviction can become overconfidence in an explanation whose uncertainties have not been resolved.",
    "Exploration, study and a larger horizon may give you an exceptional appetite for meaning. Enthusiasm for a comprehensive worldview can outrun the lived details of other people's experience.",
    "Confidence may grow through realistic commitments, sustained learning and opportunities you can turn into enduring structures. Practical ambition can narrow your sense of what counts as worthwhile growth.",
    "You may recognize possibility in independent ideas, intellectual communities and new approaches to collective problems. Hope for an ideal future can overlook the people a proposed change affects now.",
    "Growth may be nourished by compassion, imagination and openness to experiences that cannot be reduced to a single explanation. Generosity can become unbounded hope if it loses touch with practical evidence."
  ],
  "Saturn": [
    "Responsibility may become an education in taking initiative without demanding an immediate result. Self-restraint can become defensiveness when an early mistake feels like proof you should not try.",
    "You may learn to value stability through the effort of building dependable resources and commitments. Caution can become confinement when the prospect of loss controls every choice.",
    "Discipline may develop through careful thinking, patient learning and accountability for the words you use. Concern about making a mistake can make spontaneous exchange feel unnecessarily risky.",
    "Boundaries may be particularly meaningful in family, care and commitments that shape emotional security. Duty can make it difficult to recognize when support is also something you deserve.",
    "You may develop creative authority by taking your own expression seriously enough to practice it. Fear of exposure can make withholding your work feel safer than letting it be imperfect.",
    "You may gain confidence through disciplined routines and competence developed in the details. The desire to be responsible can become endless correction or a reluctance to delegate.",
    "Commitment may become a serious undertaking in which fairness needs practical terms and time to prove itself. Fear of imbalance can make personal preference difficult to voice.",
    "You may learn to distinguish durable commitments from hidden expectations, particularly where trust requires vulnerability. Caution can become rigidity if every uncertain arrangement is treated as dangerous.",
    "Convictions may gain depth through sustained study, willingness to question a belief and responsibility for its consequences. A rigid framework can obscure a perspective that challenges familiar authority.",
    "You may value a promise precisely because you know the effort required to keep it. The cultivation of competence can become identification with obligation at the expense of other sources of worth.",
    "Responsibility may be directed toward structures that protect independence, participation and long-term collective effort. Loyalty to a principle can harden into inflexibility about how others understand freedom.",
    "Discipline may give imagination and compassion a practical form that can actually support people. A wish to contain uncertainty can turn a needed pause into an unnecessarily harsh judgment."
  ],
  "Uranus": [
    "A new direction may become clear through the courage to interrupt a stagnant arrangement. A desire for immediate autonomy can make a constructive compromise seem like surrender.",
    "You may question established forms of comfort and find unexpected ways to build stability. Resistance to old conventions can become stubbornness when a new arrangement needs adjustment.",
    "Unconventional connections, questions and experiments with language may give change its momentum. Novelty alone can distract from the sustained attention an original idea requires.",
    "You may imagine different models of home, belonging and emotional freedom. The impulse to break with a restrictive custom can unsettle connections worth preserving.",
    "Originality may demand expression through creativity, personal independence and a distinctive public presence. Difference can become a performance when recognition matters more than the idea itself.",
    "You may notice where an everyday system could work differently and develop an inventive alternative. Constant revision can make a workable routine feel indefinitely incomplete.",
    "You may be drawn toward fresh forms of partnership and more equitable arrangements between independent people. The wish to avoid constraint can obscure the value of a freely chosen commitment.",
    "Change may emerge through a willingness to question hidden arrangements of control and expose assumptions beneath them. Disruption can become an end in itself when repair requires patience.",
    "An unfamiliar worldview or unorthodox exploration may open a striking new intellectual horizon. The attraction of new possibilities can make a previous conviction seem disposable before it has been understood.",
    "You may pursue change by redesigning established structures, rather than merely opposing them. Independence can become unyielding if a long-term plan cannot absorb new information.",
    "An instinct to challenge convention and picture alternatives may make innovation particularly meaningful. A theoretical ideal can become estranged from the practical circumstances that made change necessary.",
    "You may imagine freedom through unexpected artistic, spiritual or compassionate forms that evade a fixed category. An appealing possibility still needs a recognizable way to enter ordinary life."
  ],
  "Neptune": [
    "An ideal may become compelling when it calls for courage or a fresh beginning. A sense of inspiration can be mistaken for clarity about what a situation actually requires.",
    "Imagination may make beauty, nature and tactile experience particularly meaningful. An attractive vision of security can obscure the actual costs of maintaining it.",
    "Stories and connections between ideas can make imagination a rich source of understanding. The suggestive power of language can blur the boundary between a possible explanation and an established fact.",
    "Images of belonging, memory and care may deepen compassion for the people or places that feel meaningful. Nostalgia can turn an imperfect past into a standard the present cannot meet.",
    "Artistic imagination may find expression through drama, generosity and an ideal of creative possibility. A cherished image of recognition can overshadow the actual pleasure of making something.",
    "Imagination may become most constructive when translated into attentive service or meaningful detail. The wish to fulfill an ideal can make ordinary imperfections feel unnecessarily disappointing.",
    "You may be inspired by beauty, harmony and a generous vision of relationship. An imagined agreement can conceal the need to hear what each person actually wants.",
    "Symbolic depth, mystery and empathy may give your imagination particular intensity. A compelling intuition about something hidden is not itself evidence of what is actually present.",
    "An ideal of discovery, faith or a wider horizon may make unfamiliar experience feel meaningful. A wonderful explanation can become tempting before it has earned your confidence.",
    "You may imagine a more meaningful way to use authority, responsibility or the structures people rely on. A vision of what should be built needs the practical conditions that could actually sustain it.",
    "Imagination may be nourished by visions of a freer or more humane collective future. An inspiring possibility can obscure the complexity of the people whose lives would be changed.",
    "Artistic receptivity, compassion and rich symbolic association may give inner life a vivid texture. A deeply felt impression can be compelling even when its origins are unclear."
  ],
  "Pluto": [
    "A challenge may bring issues of agency, control and renewal into sharp focus. A determination to reclaim your own authority can make every disagreement feel more consequential than it is.",
    "Changes in resources, values and familiar foundations may prompt deep re-evaluation of what security means. The wish to preserve control can make renewal feel threatening.",
    "The discovery of an assumption or a shift in who controls the narrative may transform your understanding. Intellectual intensity can make conversation a struggle to establish the final explanation.",
    "Family patterns, belonging and private commitments may hold especially significant questions about power and renewal. Protecting a vulnerable bond can become an attempt to manage what other people feel.",
    "Creativity, authority and personal expression may become powerful ways to reclaim a sense of purpose. Recognition can become entangled with control if a creative difference feels like a challenge to identity.",
    "A desire to understand what keeps a system working may lead to significant change through practical details. Scrutiny can become a compulsion to control every imperfect process.",
    "Relationships and negotiated agreements may bring questions about influence, reciprocity and personal authority into focus. A wish for reciprocity can harden into a need to manage the outcome of every negotiation.",
    "The willingness to confront what is concealed or difficult may give renewal a particular depth. Intensity can become a need to penetrate every ambiguity when some uncertainty is unavoidable.",
    "A shift in conviction or perspective may change what you regard as authoritative and meaningful. Passion for an explanation can turn a belief into something that is itself hard to question.",
    "You may become particularly attentive to the structures of power beneath roles, institutions and tangible achievement. A wish to reshape a system can become preoccupation with controlling its outcome.",
    "Collective systems, independence and changing expectations may become important contexts for questions of influence and renewal. A determination to transform an arrangement can overlook the individuals affected by it.",
    "Imagination and symbolic meaning may provide ways to encounter difficult changes without reducing them to a single explanation. The search for hidden significance can give uncertainty more weight than the evidence supports."
  ]
};

// Sign-based classical Western dignity only (no degree scoring, actual
// ruler condition, prediction, modern-planet classical dignities or Jyotish friendships).
export const placementConventionSource={
  id:'traditional-western-rulership',
  label:'Traditional Western sign rulership and dignity — William Lilly, Christian Astrology (1647), p. 104',
  description:'Historical symbolic sign conventions. Not actual planetary aspects or a complete assessment of a planet’s condition.',
  url:'https://upload.wikimedia.org/wikipedia/commons/6/63/Christian_Astrology_%28IA_ca-william-lilly%29.pdf#page=126',
};
const rulership={
 Aries:['Mars','initiative, decisive action and the courage to begin'],
 Taurus:['Venus','continuity, pleasure and the value of what you cultivate'],
 Gemini:['Mercury','curiosity, communication and the exchange of ideas'],
 Cancer:['Moon','emotional continuity, memory and a sense of belonging'],
 Leo:['Sun','creative self-expression, confidence and a recognizable personal purpose'],
 Virgo:['Mercury','discernment, practical knowledge and attention to detail'],
 Libra:['Venus','reciprocity, beauty and the art of relating'],
 Scorpio:['Mars','determination, boundaries and the courage to confront what is difficult'],
 Sagittarius:['Jupiter','discovery, meaning and a broader view of what is possible'],
 Capricorn:['Saturn','discipline, time and structures that can bear responsibility'],
 Aquarius:['Saturn','the principles and structures through which independence can endure'],
 Pisces:['Jupiter','imagination, generosity and an openness to larger possibilities'],
};
const exaltation={Sun:'Aries',Moon:'Taurus',Mercury:'Virgo',Venus:'Pisces',Mars:'Capricorn',Jupiter:'Cancer',Saturn:'Libra'};
const constructive={
 Sun:'Purpose becomes more durable when your identity can guide a choice without depending on every outcome to confirm it.',
 Moon:'Emotional security becomes more flexible when there is room for feeling and deliberate choice.',
 Mercury:'Insight becomes most useful when a good explanation leaves room for new evidence.',
 Venus:'The constructive expression is a way of valuing and relating that honors both your preferences and another person’s freedom.',
 Mars:'Your drive becomes most constructive when it gives a meaningful purpose momentum while leaving others room to contribute their own initiative.',
 Jupiter:'Growth becomes more durable when enthusiasm and opportunity are accompanied by discernment about what you can sustain.',
 Saturn:'Responsibility becomes a source of freedom when the structures you build support the life you actually want to live.',
 Uranus:'Originality becomes constructive when the freedom you seek also makes room for other people to participate.',
 Neptune:'Imagination becomes a practical resource when you can give an ideal a clear form without confusing it with a fact.',
 Pluto:'Renewal becomes constructive when greater awareness of influence expands the choices available to you and others.',
};
const rulerIntent={
 Sun:'For the Sun, this is a framework for developing a purpose that feels recognizably your own.',
 Moon:'For the Moon, it helps describe what makes an experience emotionally meaningful rather than merely familiar.',
 Mercury:'Mercury turns that emphasis toward the way you interpret, explain and exchange ideas.',
 Venus:'Venus translates that emphasis into attraction, aesthetic taste and what makes an exchange feel worthwhile.',
 Mars:'Mars makes that symbolism active: what moves you to act, what you defend, and how you respond to resistance.',
 Jupiter:'Jupiter directs that emphasis toward expanding experience, confidence and understanding.',
 Saturn:'Saturn asks how that emphasis can acquire lasting form through limits, time and responsibility.',
 Uranus:'Uranus brings a modern symbolic emphasis on innovation into this traditional sign framework.',
 Neptune:'Neptune brings imagination and ideals into this traditional sign framework.',
 Pluto:'Pluto brings a modern symbolic emphasis on power and transformation into this traditional sign framework.',
};
export function westernSignCondition(body,sign){
 const value=rulership[sign];
 const index=signs.indexOf(sign);
 if(!value||index<0||!planetThemes[body]) return null;
 const opposite=signs[(index+6)%12],isClassical=Object.hasOwn(exaltation,body);
 return {ruler:value[0],classical:isClassical,
   domicile:isClassical&&value[0]===body,
   exalted:isClassical&&exaltation[body]===sign,
   detriment:isClassical&&rulership[opposite][0]===body,
   fall:isClassical&&exaltation[body]===opposite};
}
function rulingParagraph(body,sign){
 const rule=westernSignCondition(body,sign),lens=rulership[sign][1];
 const rulerName=['Sun','Moon'].includes(rule.ruler)?'the '+rule.ruler:rule.ruler;
 let text=sign+' is traditionally ruled by '+rulerName+', associated with '+lens+'. '+rulerIntent[body];
 if(rule.domicile&&rule.exalted)text+=' Traditional Western astrology calls this both domicile and exaltation, an especially familiar symbolic language for '+body+' at the sign level.';
 else if(rule.domicile)text+=' This is also '+body+'’s traditional domicile, a sign whose qualities are treated as familiar to the planet.';
 else if(rule.exalted)text+=' Traditional Western astrology calls this sign '+body+'’s exaltation, a sign-based convention in which the planet’s distinctive qualities receive emphasis.';
 else if(rule.detriment&&rule.fall)text+=' Traditional Western astrology calls this both detriment and fall: a symbolic tension that can invite a less familiar way of expressing the planet.';
 else if(rule.detriment)text+=' This is the planet’s traditional detriment, where its usual style may need to work through a contrasting approach.';
 else if(rule.fall)text+=' This is the planet’s traditional fall, a symbolic invitation to find a different way of expressing its familiar strengths.';
 return text;
}
// Each actor/arena pair contributes a distinct mechanism and integration.
const actorArena = {
 "Sun": [
  [
   "may bring personal purpose to the fore in unfamiliar situations",
   "show your convictions through action without setting everyone else’s pace"
  ],
  [
   "can give your resources and priorities a personal significance",
   "reserve your investment for commitments that express your own values"
  ],
  [
   "can bring purpose into the way you learn and exchange ideas",
   "let a conversation sharpen your point of view rather than become a performance"
  ],
  [
   "can make the character of your private life central to your identity",
   "choose which inherited customs still express the person you are becoming"
  ],
  [
   "can give creative pleasure an unusually personal importance",
   "make room for work that carries your signature even without applause"
  ],
  [
   "can turn daily responsibilities into a visible expression of your priorities",
   "choose a standard of work that expresses purpose without demanding perfection"
  ],
  [
   "can illuminate what you want to stand for within a partnership",
   "make commitments that honor the bond without surrendering your own direction"
  ],
  [
   "can bring personal principles into decisions about trust and shared stakes",
   "state the principle behind a shared decision rather than use influence to prove your worth"
  ],
  [
   "can give learning and convictions the force of a personal calling",
   "put a cherished principle into practice while remaining open to a better account"
  ],
  [
   "can make public responsibility a meaningful expression of your aims",
   "define the work you want to represent instead of measuring identity by status"
  ],
  [
   "can give friendships and shared ambitions a strong sense of personal purpose",
   "contribute a distinctive direction to a collective project without needing to represent everyone"
  ],
  [
   "can make solitude a place to discover what matters without an audience",
   "protect a private creative commitment that needs no witness to matter"
  ]
 ],
 "Moon": [
  [
   "can make an emotional response part of how you enter a situation",
   "recognize the need behind an immediate reaction before it sets the tone"
  ],
  [
   "can give familiar resources an emotional meaning beyond their price",
   "distinguish a genuinely sustaining possession or habit from the comfort of keeping it"
  ],
  [
   "can give conversations and ordinary encounters lasting emotional weight",
   "name the present feeling rather than let an old phrase speak for it"
  ],
  [
   "can make private rhythms and family bonds especially meaningful",
   "create a home routine that offers reassurance without requiring everyone to feel alike"
  ],
  [
   "can give play and self-expression an intimate emotional importance",
   "allow creative pleasure to carry a feeling without needing an approving response"
  ],
  [
   "can make the rhythm of daily work inseparable from emotional wellbeing",
   "build pauses and manageable routines that leave emotional room for the rest of life"
  ],
  [
   "can bring the need for reassurance into close agreements",
   "make the need for care explicit rather than rely on a partner to infer it"
  ],
  [
   "can make trust and shared vulnerability emotionally consequential",
   "ask for the conditions that would make accepting help feel secure"
  ],
  [
   "can connect emotional belonging with encounters outside the familiar",
   "retain what nurtures you while allowing unfamiliar customs to become meaningful"
  ],
  [
   "can bring sensitivity and care into the part you play publicly",
   "separate the care you offer through work from the reassurance you need yourself"
  ],
  [
   "can make friendship and community important sources of emotional continuity",
   "seek bonds in which belonging survives a difference of feeling or a period apart"
  ],
  [
   "can make solitude an important setting for recognizing your feelings",
   "give a private feeling space to become clear before deciding whether to share it"
  ]
 ],
 "Mercury": [
  [
   "can make the way you speak and think central to a first impression",
   "ask a genuine follow-up before letting your first interpretation define the encounter"
  ],
  [
   "can make words and judgments consequential in questions of value",
   "compare the reasons behind a price or purchase before deciding what it is worth"
  ],
  [
   "can give everyday language and learning particular vitality",
   "test a useful distinction by explaining it in a second way"
  ],
  [
   "can give family stories and private conversations particular intellectual importance",
   "separate a familiar family explanation from what you can establish now"
  ],
  [
   "can make inventive thinking especially rewarding in creative work",
   "leave an unfinished experiment open to an alternative explanation"
  ],
  [
   "can give analysis and communication practical force in ordinary work",
   "test one correction to a recurring task instead of endlessly rethinking the method"
  ],
  [
   "can make the wording of agreements especially consequential",
   "verify that both people mean the same thing rather than win the wording"
  ],
  [
   "can direct inquiry into the unspoken terms of trust and shared responsibilities",
   "make the terms of consent concrete before drawing conclusions about another person's intentions"
  ],
  [
   "can bring an exploratory intelligence into study and belief",
   "test a broad principle against a concrete counterexample"
  ],
  [
   "can give explanation and judgment a visible role in public work",
   "communicate the assumptions behind a decision so others can act on it"
  ],
  [
   "can make the circulation of ideas within a group particularly important",
   "invite another member to test the proposed idea rather than make fluency stand in for consensus"
  ],
  [
   "can give private thought room to develop outside immediate conversation",
   "translate an inward insight into a clear claim before asking someone else to act on it"
  ]
 ],
 "Venus": [
  [
   "can make taste and affection part of the way you meet the world",
   "express a preference warmly without requiring a new acquaintance to share it"
  ],
  [
   "can give money and possessions an aesthetic and emotional significance",
   "choose what you genuinely enjoy and can sustain rather than what demonstrates your worth"
  ],
  [
   "can make everyday exchanges a setting for warmth and aesthetic discovery",
   "give someone a personal gesture that leaves room for their different taste"
  ],
  [
   "can give beauty and care a tangible place in private life",
   "make a shared space reflect both your taste and the people living in it"
  ],
  [
   "can give creative work the intimate quality of something chosen for love",
   "make a creative choice for its own pleasure rather than for the response it earns"
  ],
  [
   "can make small courtesies and practical care meaningful in daily work",
   "offer a gesture of care without silently turning it into an obligation"
  ],
  [
   "can give affection and reciprocity a central place in close bonds",
   "express the preference behind an agreement instead of sacrificing it for harmony"
  ],
  [
   "can make affection inseparable from trust and the terms of sharing",
   "clarify the expectations attached to a gift before treating acceptance as intimacy"
  ],
  [
   "can bring aesthetic curiosity into encounters with unfamiliar cultures or ideas",
   "let a new taste broaden affection without devaluing what is already dear to you"
  ],
  [
   "can give taste and values a visible place in public work",
   "make the way credit and reward are shared express the values behind the work"
  ],
  [
   "can make friendship a fruitful arena for affection and shared taste",
   "let affinity develop into collaboration without treating a different preference as disloyalty"
  ],
  [
   "can make private attachments and imagined beauty deeply meaningful",
   "give an inward affection a form without assuming another person experiences it the same way"
  ]
 ],
 "Mars": [
  [
   "can make initiative a defining part of how you enter unfamiliar situations",
   "set the pace of your own action while allowing others to choose their response"
  ],
  [
   "can direct determination toward resources, earning and the defense of personal values",
   "make the practical boundary or cost explicit before competing over a possession"
  ],
  [
   "can give argument and everyday learning an active, challenging quality",
   "turn an objection into a proposal the other person can actually evaluate"
  ],
  [
   "can direct courage and frustration into the choices that shape home life",
   "agree on a practical household change rather than defend a position for its own sake"
  ],
  [
   "can direct competitive energy toward play, invention and creative risks",
   "give the contest a creative goal so that winning does not become the whole point"
  ],
  [
   "can make everyday work a direct arena for initiative and problem-solving",
   "change the recurring task in a way that protects the effort required tomorrow"
  ],
  [
   "can make close partnership an arena for initiative and direct negotiation",
   "offer a concrete alternative and allow the other person to shape the agreement"
  ],
  [
   "can direct determination toward boundaries, trust and the terms of shared stakes",
   "make the proposed change and its consequences clear before acting on someone else's resources"
  ],
  [
   "can direct courage toward learning, exploration and convictions",
   "put a principle to a practical test that admits a different result"
  ],
  [
   "can make professional ambition an arena for sustained initiative",
   "divide the public responsibility into achievable commitments without treating every setback as a personal defeat"
  ],
  [
   "can make friendships, alliances and shared goals an arena for decisive initiative",
   "give a shared cause momentum through a concrete proposal, letting collaborators shape the outcome and share recognition"
  ],
  [
   "can direct effort into private projects and struggles that are not immediately visible",
   "choose one named purpose for an unobserved effort so that privacy does not turn into drift"
  ]
 ],
 "Jupiter": [
  [
   "can bring a sense of possibility to the way you approach a new situation",
   "try an unfamiliar role on terms that leave room to learn from the result"
  ],
  [
   "can connect growth and opportunity with what you cultivate or invest",
   "distinguish a promising investment from enthusiasm about its potential"
  ],
  [
   "can make ordinary learning and exchange a source of broadening perspective",
   "follow one promising connection far enough to decide what it actually explains"
  ],
  [
   "can give generosity and growth an important place in home and family",
   "offer a form of support you could keep giving without exhausting your own resources"
  ],
  [
   "can connect creative risk and pleasure with the discovery of new possibilities",
   "develop one inspiring experiment before promising its results"
  ],
  [
   "can make everyday work an unexpected arena for education and opportunity",
   "build a repeatable improvement into the ordinary day rather than chase an impressive exception"
  ],
  [
   "can bring confidence and discovery into close relationships",
   "test whether an expansive agreement really has the support of both people"
  ],
  [
   "can expand your understanding of trust and shared commitments",
   "check the obligations behind a shared opportunity before offering confidence or resources"
  ],
  [
   "can make study and exploration deeply meaningful",
   "share what you have learned as an invitation to grow rather than a promise to carry everyone with you"
  ],
  [
   "can connect professional direction with the search for growth and meaning",
   "choose a real learning opportunity with a scope you can fulfill"
  ],
  [
   "can bring expansive curiosity and optimism into a common cause",
   "turn hope for a group into a tangible opportunity its members actually choose"
  ],
  [
   "can give private study and reflection a wider sense of possibility",
   "give one private conviction a small observable test while leaving room for mystery"
  ]
 ],
 "Saturn": [
  [
   "can bring questions of competence and responsibility into first encounters",
   "take a manageable initiative without treating an imperfect first step as failure"
  ],
  [
   "can make resources a practical test of responsibility and self-trust",
   "design a sustainable commitment of time or money rather than make security depend on never risking anything"
  ],
  [
   "can give ordinary learning and speech the weight of accountability",
   "allow a provisional explanation while committing to check what remains uncertain"
  ],
  [
   "can make private responsibilities and family continuity significant",
   "distinguish a duty you have chosen from a family expectation you have merely inherited"
  ],
  [
   "can place creative enjoyment and play in dialogue with discipline",
   "give practice a regular place without withholding joy until the work is perfect"
  ],
  [
   "can make the structures of everyday work an important measure of commitment",
   "establish one routine whose boundaries account for both work and recovery"
  ],
  [
   "can make partnerships a setting for learning the weight of commitments",
   "define what each partner can realistically sustain before offering an open-ended promise"
  ],
  [
   "can make shared responsibility and trust a serious field of learning",
   "agree on how an obligation ends as carefully as how it begins"
  ],
  [
   "can give convictions the weight of study and long-term consequences",
   "test a principle by living with its consequences rather than treating doubt as irresponsibility"
  ],
  [
   "can connect public achievement to a careful education in responsibility",
   "choose an ambition whose obligations you genuinely want to carry over time"
  ],
  [
   "can make community commitments a test of enduring responsibility",
   "define a group rule whose burden and benefit the members can actually share"
  ],
  [
   "can give private boundaries and unobserved commitments a special weight",
   "make solitude restorative through a chosen boundary rather than an indefinite obligation"
  ]
 ],
 "Uranus": [
  [
   "can make experimentation central to the way you enter a new situation",
   "offer a different approach without making surprise itself the measure of originality"
  ],
  [
   "can bring innovation into questions of resources and independence",
   "test a new way of using a resource on a scale that does not sacrifice essential stability"
  ],
  [
   "can make unexpected ideas and unconventional questions part of everyday learning",
   "translate an unusual connection into an example another person can evaluate"
  ],
  [
   "can bring questions of freedom into the customs and arrangements of home life",
   "change an inherited routine with the consent of the people who rely on it"
  ],
  [
   "can make the unfamiliar especially compelling in creativity and play",
   "allow an unconventional experiment to develop before discarding it for another novelty"
  ],
  [
   "can bring innovation into routines and ordinary obligations",
   "pilot a more flexible way of working before removing a reliable process"
  ],
  [
   "can make the need for freedom important in close agreements",
   "negotiate room for independence without making uncertainty a unilateral condition"
  ],
  [
   "can bring unconventional thinking to shared commitments and influence",
   "reconsider an arrangement explicitly with everyone whose resources it affects"
  ],
  [
   "can bring intellectual independence into learning and belief",
   "give a new idea the same test you would apply to a conventional one"
  ],
  [
   "can make public work a meaningful arena for experimentation",
   "demonstrate an alternative in a manageable setting before asking an institution to change"
  ],
  [
   "can bring a desire for freer collective arrangements into friendships",
   "design a change with the people who must participate rather than merely reject the old rules"
  ],
  [
   "can make private experimentation a meaningful form of independence",
   "allow an unobserved idea enough continuity to develop into a purposeful alternative"
  ]
 ],
 "Neptune": [
  [
   "can make imagination and receptivity a part of how you encounter unfamiliar situations",
   "distinguish the atmosphere you sense from the facts a new acquaintance has actually shared"
  ],
  [
   "can bring ideals and imaginative value into questions about possessions",
   "separate what a resource symbolizes from the practical terms on which it can be kept"
  ],
  [
   "can give association, metaphor and sensitivity a role in everyday communication",
   "check whether another person understood the image as you intended"
  ],
  [
   "can make imagination and subtle feeling significant in private life",
   "let a shared atmosphere inspire a caring gesture without assuming everyone feels the same"
  ],
  [
   "can bring imagination and sensitivity into creative play",
   "give a compelling vision a tangible form without demanding that it embody every ideal"
  ],
  [
   "can give a desire to serve imaginative form through ordinary work",
   "name the scope of a helpful task so care does not become an open-ended obligation"
  ],
  [
   "can give ideals and sensitivity an important place in close bonds",
   "distinguish the person before you from the relationship you imagine they could offer"
  ],
  [
   "can bring intuition and symbolic meaning into the territory of trust",
   "make shared expectations explicit rather than rely on a sensed understanding"
  ],
  [
   "can make the search for meaning especially rich in imagination",
   "allow a powerful symbol to inspire inquiry without treating resonance as proof"
  ],
  [
   "can bring vision and imagination into the work by which you are known",
   "give a public ideal a practical form and a factual standard for its results"
  ],
  [
   "can give shared imagination and ideals particular resonance in community",
   "turn a beautiful collective vision into a proposal that accommodates real differences"
  ],
  [
   "can make private imagination and contemplation particularly rich",
   "give a private impression a creative form while distinguishing its meaning from external evidence"
  ]
 ],
 "Pluto": [
  [
   "can bring questions of personal agency into first encounters",
   "assert your own choice without treating another person's different response as a struggle for control"
  ],
  [
   "can make questions of power and change significant in what you possess",
   "distinguish keeping control of a resource from genuinely sustaining your ability to choose"
  ],
  [
   "can bring intensity and a search for underlying assumptions into conversation",
   "pursue a revealing question without making the final explanation a contest of authority"
  ],
  [
   "can make private loyalties and inherited patterns consequential in renewal",
   "recognize an inherited expectation without trying to manage everyone else's response to changing it"
  ],
  [
   "can give creative self-expression a powerful relationship to authority",
   "let a creative risk reclaim your voice without controlling how others interpret the work"
  ],
  [
   "can focus the search for underlying causes on routines and practical work",
   "address the mechanism behind a recurring difficulty without managing every small exception"
  ],
  [
   "can bring questions of influence to the heart of close commitments",
   "clarify the power each person actually has over a decision and make room for voluntary agreement"
  ],
  [
   "can make the terms of trust and shared control deeply consequential",
   "name what each person is free to withdraw before seeking a deeper commitment"
  ],
  [
   "can bring transformation into the foundations of conviction",
   "examine the evidence for a cherished explanation without making intellectual authority the prize"
  ],
  [
   "can direct attention to the structures of influence beneath public achievement",
   "change a workable institutional condition rather than try to control every outcome"
  ],
  [
   "can bring questions of power and renewal into collective ambitions",
   "make the rules by which a network distributes influence visible to the people affected"
  ],
  [
   "can direct intensity toward privately held symbols and patterns",
   "give an inward realization time to develop without forcing a hidden explanation onto uncertainty"
  ]
 ]
};
const signCounterweight = {
 "Sun": [
  "Giving others a chance to catch up",
  "Distinguishing continuity from an identity you have outgrown",
  "Allowing one idea time to develop",
  "Recognizing that loyalty need not require an inherited role",
  "Separating the joy of creating from the attention it attracts",
  "Allowing imperfect work to express what matters",
  "Distinguishing your own wishes from the approval they receive",
  "Accepting that not every uncertainty conceals a deeper problem",
  "Giving a new conviction a practical test",
  "Distinguishing competence from your value as a person",
  "Recognizing where a conventional choice still serves you",
  "Giving an ideal a definite, even provisional shape"
 ],
 "Moon": [
  "Naming the need beneath your initial response",
  "Recognizing when a familiar comfort is no longer reassuring",
  "Giving a feeling time before explaining it",
  "Distinguishing change from the loss of a bond",
  "Recognizing the difference between feedback and rejection",
  "Allowing a day to remain imperfect without withholding care",
  "Making room for a feeling that complicates harmony",
  "Distinguishing a reasonable need for privacy from a fear of vulnerability",
  "Allowing a difficult feeling to remain present before looking for perspective",
  "Treating a need for reassurance as legitimate",
  "Letting others know what a quiet interval means to you",
  "Distinguishing your own feeling from the atmosphere around you"
 ],
 "Mercury": [
  "Pausing long enough to test a first impression",
  "Allowing established opinions to meet contrary evidence",
  "Following a promising idea beyond its novelty",
  "Separating a remembered feeling from today's information",
  "Testing the argument beneath an engaging delivery",
  "Accepting a useful answer with clearly stated limitations",
  "Recognizing when enough perspectives are already understood",
  "Leaving an unanswered question open rather than inferring a motive",
  "Testing the details beneath a broad explanation",
  "Giving a seemingly impractical question a fair hearing",
  "Applying ordinary scrutiny to an original idea",
  "Checking how a metaphor is understood"
 ],
 "Venus": [
  "Allowing affection to develop at a different pace",
  "Distinguishing care from the wish to possess",
  "Making space for intimacy after novelty fades",
  "Welcoming an honest difference without treating it as rejection",
  "Valuing affection that does not arrive as visible praise",
  "Recognizing what is already pleasing before seeking refinement",
  "Naming the desire beneath a wish for harmony",
  "Letting trust develop without demanding a demonstration",
  "Allowing continuity to be as valuable as discovery",
  "Distinguishing reliability from the conditions of being valued",
  "Recognizing when freedom and reassurance both matter",
  "Making room for an actual person's needs beside an imagined ideal"
 ],
 "Mars": [
  "Separating urgency from a need to win the first move",
  "Recognizing when persistence is turning into a contest of wills",
  "Listening before answering an objection",
  "Naming the hurt or need beneath a defensive impulse",
  "Keeping the purpose of the effort distinct from the credit you receive",
  "Distinguishing useful correction from accumulated frustration",
  "Stating a boundary before resentment gathers",
  "Knowing when determination is becoming an attempt to control an outcome",
  "Allowing a contrary perspective to test your conviction",
  "Recognizing the real limits of your time and energy",
  "Identifying which restriction actually prevents progress",
  "Giving a sensed need a specific name"
 ],
 "Jupiter": [
  "Checking the cost behind an exciting possibility",
  "Noticing when familiarity is limiting exploration",
  "Following one promising connection to a real conclusion",
  "Distinguishing generosity from an unsustainable promise",
  "Giving a compelling vision a practical trial",
  "Allowing learning to have value before its utility is obvious",
  "Making room for disagreement within an optimistic proposal",
  "Identifying the uncertainty beneath a convincing explanation",
  "Testing a broad belief against contrasting lived experience",
  "Allowing some growth to be valuable without measurable achievement",
  "Listening to the people affected by an envisioned improvement",
  "Distinguishing meaningful possibility from demonstrable fact"
 ],
 "Saturn": [
  "Allowing a first effort to be provisional",
  "Distinguishing careful boundaries from fear of loss",
  "Making room for a correctable mistake",
  "Recognizing where a duty should include care for yourself",
  "Letting expression precede perfect mastery",
  "Treating competence as something developed, not proved at once",
  "Allowing a fair agreement to be revised",
  "Distinguishing a healthy boundary from control of disclosure",
  "Leaving room for doubt while honoring a commitment",
  "Choosing responsibilities for their meaning rather than status",
  "Accepting that others may express the same principle differently",
  "Giving a diffuse obligation a definite and sustainable limit"
 ],
 "Uranus": [
  "Distinguishing initiative from reaction against restraint",
  "Testing novelty against the stability you still need",
  "Letting an inventive connection withstand ordinary scrutiny",
  "Making room for the people who rely on an inherited arrangement",
  "Giving an original experiment time beyond its first excitement",
  "Preserving reliable detail while changing the larger method",
  "Recognizing both independence and mutual commitment",
  "Allowing those who share a stake to influence the change",
  "Subjecting an unconventional idea to the same evidence as a familiar one",
  "Distinguishing useful structural change from novelty for its own sake",
  "Keeping individual needs visible within collective ideals",
  "Giving a private experiment continuity beyond its first surprise"
 ],
 "Neptune": [
  "Distinguishing a compelling impulse from an established need",
  "Separating imagined value from practical conditions",
  "Checking what an evocative image actually communicates",
  "Recognizing the difference between a felt atmosphere and another person's needs",
  "Allowing a creative vision an imperfect but tangible form",
  "Defining the scope of what your care can realistically accomplish",
  "Distinguishing a person from the ideal they seem to embody",
  "Making consent and expectations explicit",
  "Distinguishing meaningful symbolism from evidence",
  "Testing an ideal against the conditions needed to sustain it",
  "Remembering the different people within an inspiring collective image",
  "Letting intuition inspire rather than decide the result"
 ],
 "Pluto": [
  "Distinguishing a real boundary from a contest over authority",
  "Separating the wish for security from the need to keep control",
  "Leaving room for an explanation that does not belong solely to you",
  "Distinguishing a protective impulse from an attempt to manage others' feelings",
  "Letting creativity carry meaning without controlling its reception",
  "Distinguishing an underlying cause from an imperfect detail",
  "Noticing when a wish for fairness has turned into unilateral control",
  "Allowing trust to coexist with uncertainty and voluntary privacy",
  "Giving an authoritative conviction a genuine counterexample",
  "Distinguishing a structural problem from the desire to control its outcome",
  "Remembering the individuals affected by a collective transformation",
  "Allowing uncertainty to remain uncertainty despite the pull of hidden meaning"
 ]
};

const marsGroupManifestation=[
 "A group may welcome the initial momentum, yet need time to decide whether it shares the direction.",
 "You may sustain a collaboration after the initial enthusiasm fades; its pace must still accommodate a change in circumstances.",
 "An alternate proposal can break a group deadlock, provided others have time to respond rather than defend their first position.",
 "A friendship can become a reason to defend a shared cause; it matters whether the cause actually represents the needs of everyone involved.",
 "Your confidence may energize a collective ambition and bring people together around a vision; leaving others visible makes that leadership generous rather than competitive.",
 "Recognizing the detail that obstructs a shared project can make your effort especially valuable, when correction does not feel like a verdict on the group.",
 "A clear agreement on responsibilities may turn a hesitant alliance into an active one, without requiring everyone to adopt the same preference.",
 "A collective undertaking may benefit from your willingness to confront a difficult problem and hold your effort until it can be used effectively.",
 "A friendship organized around a larger principle can give your effort direction, while leaving room for collaborators who interpret it differently.",
 "You may help a group move from an ambitious idea to an undertaking with a durable structure, provided the workload remains sustainable.",
 "A group’s existing rules may become a point of creative resistance: demonstrating a better way can invite collaborators into the change.",
 "An ideal may inspire service to a friendship or shared cause; a clearly named objective can help the group turn that inspiration into action."
];

// Only the integrated wheel example uses the second placement. A sign ruler
// is a convention, never evidence of a measured connection between planets.
const groupOpening = 'Imagine your friends are opening a group show. Nobody steps up to welcome the crowd, so you take the microphone. ';
const groupExamples = {
  Cancer: groupOpening + 'You might want your friends to know you’re in their corner as strangers study their work. If the room goes quiet, you may rush to explain each piece. A warm welcome can be enough. Let the artists tell their own stories.',
  Virgo: groupOpening + 'You might have spotted a name missing from the program. The friend who stayed late hanging every picture is standing at the back. Thanking them by name can mean a lot. The tricky part is putting down the list before you spend the whole evening checking it.',
};

export function marsGroupContext(fact, chart, placements, sectors) {
  if (fact.body !== 'Mars' || fact.sign !== 'Leo' || fact.house !== 11 ||
      chart?.birthTimeKnown !== true || chart.timePrecision !== 'exact' ||
      chart.houseSystem !== 'Whole Sign' || chart.calculation?.zodiac !== 'Tropical' ||
      chart.calculation.frame !== 'Geocentric' || !Array.isArray(chart.facts) ||
      westernSignCondition(fact.body, fact.sign).ruler !== 'Sun') return;

  // Leo in the eleventh Whole Sign house requires Libra rising. Reject
  // conflicting anchors when present, even if both target houses look right.
  if (chart.facts.some(f => (f.id === 'ascendant' || f.id === 'house-1') &&
      (f.sign !== 'Libra' || !Number.isFinite(f.longitude) || Math.floor(f.longitude / 30) !== 6))) return;

  // Match by identity AND by meaning. An extra record with a different ID
  // for the same planet or house makes the evidence ambiguous in either order.
  function verifiedPlacement(body, sign, number) {
    const id = 'placement-' + body.toLowerCase();
    const matches = chart.facts.filter(p => p.body === body || p.id === id);
    const point = matches[0];
    if (matches.length !== 1 || point.kind !== 'placement' || point.id !== id || point.body !== body ||
        !placements?.includes(point) || point.verified === false || point.uncertain ||
        (point.label && point.label !== body + ' in ' + sign) ||
        point.sign !== sign || point.house !== number || !Number.isFinite(point.longitude) ||
        signs[Math.floor(point.longitude / 30)] !== sign || point.degree !== point.longitude % 30) return;

    const houseId = 'house-' + number;
    const houses = chart.facts.filter(h => h.id === houseId || (h.kind === 'house' && (h.number === number || h.sign === sign)));
    const house = houses[0];
    if (houses.length !== 1 || house.kind !== 'house' || house.id !== houseId ||
        !sectors.includes(house) || house.verified === false || house.uncertain ||
        house.number !== number || house.sign !== sign || house.longitude !== signs.indexOf(sign) * 30) return;
    return { point, house };
  }

  const mars = verifiedPlacement('Mars', 'Leo', 11);
  if (mars?.point !== fact) return;
  const sun = verifiedPlacement('Sun', 'Cancer', 10) ?? verifiedPlacement('Sun', 'Virgo', 12);
  if (!sun) return;
  return { example: groupExamples[sun.point.sign], mars, sun };
}

// Chart evidence stays separate from narrative; references describe which verified
// factors support a symbolic passage, not observed personality facts.
export function placementNarrativeEvidence(fact,{verifiedHouse=false,group}={}){
 const {body,sign}=fact??{};
 const condition=westernSignCondition(body,sign);
 if(!condition)return null;
 const house=verifiedHouse&&Number.isInteger(fact.house)&&houseThemes[fact.house-1]?fact.house:null;
 const placement=body+' in '+sign, arena=house?'House '+house:null;
 const factors=[placement,...(arena?[arena]:[])];
 const example = {paragraph:2,factors,kind:'Illustrative manifestation, not an observed event'};
 let summary=factors.join(' · ')+' — original symbolic interpretation of the placement, an illustrative manifestation, and a possible constructive expression.';
 if (group) {
   const { mars, sun } = group;
   example.factors = [...factors, 'Sun in ' + sun.point.sign, 'House ' + sun.house.number];
   example.evidenceReferences = [mars.point.id, mars.house.id, sun.point.id, sun.house.id, placementConventionSource.id];
   const cite = ({point, house}) => point.body + ' in ' + point.sign + ', House ' + house.number +
     ' (' + point.id + ', ' + house.id + ')';
   summary = 'The group example draws on ' + cite(mars) + ' and ' + cite(sun) +
     '. The Sun provides symbolic context through traditional Western sign rulership. Measured aspects are shown separately.';
 }
 return {
  convention:rulingParagraph(body,sign),
  passages:[
   {paragraph:1,factors,kind:'Symbolic synthesis of verified placement'},
   example,
   {paragraph:3,factors,kind:'Symbolic tension and constructive expression'}
  ],
  summary
 };
}
export function placementNarrativeParts(fact,{verifiedHouse=false,group}={}){
 const {body,sign}=fact??{};
 const planet=planetThemes[body],index=signs.indexOf(sign),voice=planetSignVoice[body]?.[index];
 if(!planet||!voice)return null;
 const house=verifiedHouse&&Number.isInteger(fact.house)?houseThemes[fact.house-1]:null;
 const expression=placementExpression[body][sign];
 const split=voice.indexOf('. ');
 const strength=split<0?voice:voice.slice(0,split+1);
 const tension=split<0?'':voice.slice(split+2);
 if(!house){
  return {
   opening:body+' in '+sign+' expresses '+planet[1]+'. '+strength,
   manifestation:'In everyday experience, you may '+expression+'.',
   shadow:tension,
   integration:constructive[body],
  };
 }
 const [hook,resolve]=actorArena[body][fact.house-1];
 const scene=['At an unfamiliar threshold,','As you decide what is worth keeping,','In an ordinary exchange,','When domestic needs conflict,','As a new idea takes form,','When an ordinary task becomes difficult,','In a shared decision,','When something valuable is shared,','In an encounter with an unfamiliar perspective,','When others rely on your work,','As a collective goal takes shape,','Away from public expectations,'][fact.house-1];
 // The sign supplies the actor's manner; the house gives that very action an arena.
 // Avoid appending a generic sign definition or a house-wide concluding aphorism.
 const opening=body+' in '+sign+' in your '+house[0]+' house '+hook+'. '+scene+' you may '+expression+'.';
 const groupScene=body==='Mars'&&fact.house===11;
 const manifestation=groupScene ? (group?.example ?? marsGroupManifestation[index]) : houseExpression[body][fact.house-1];
 return {opening,manifestation,manifestationRole:groupScene ? 'example' : 'house',shadow:tension,integration:signCounterweight[body][index]+' can help you '+resolve+'.'};
}

export function placementPassages(fact, context) {
  const parts = placementNarrativeParts(fact, context);
  if (!parts) return null;
  return [
    { role: 'opening', text: parts.opening },
    { role: parts.manifestationRole ?? 'example', text: parts.manifestation },
    { role: 'integration', text: [parts.shadow, parts.integration].filter(Boolean).join(' ') },
  ];
}

export function buildPlacementNarrative(fact, context) {
  return placementPassages(fact, context)?.map(passage => passage.text) ?? null;
}
