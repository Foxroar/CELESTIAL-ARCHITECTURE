import {placementExpression} from './placement-expression.js';

// Original symbolic editorial material. Pair order is canonical; geometry is
// supplied by calculated chart facts. Each row has five different mechanisms,
// a concrete range of manifestations, a pair-specific risk and an integration.
const bodies='Sun Moon Mercury Venus Mars Jupiter Saturn Uranus Neptune Pluto'.split(' ');
const kinds=['conjunction','sextile','square','trine','opposition'];
const limits={conjunction:7,sextile:4,square:6,trine:6,opposition:7};
const pair = {
'Sun Moon':[
 'Purpose and feeling may arise from the same inner impulse. What matters emotionally can become inseparable from what you decide to stand for.',
 'A small deliberate choice can connect your conscious priorities with the rhythms that make you feel secure.',
 'An ambition may feel right in principle while unsettling the part of you that needs familiarity or care.',
 'Your sense of direction can draw nourishment from emotional self-awareness, making chosen commitments feel inwardly meaningful.',
 'The wish to follow your own direction may become clearer when it meets an equally real need for connection, reassurance or home.',
 'In private life this can color the decisions you make about belonging and independence. Creative work may become a way to translate memories and feelings into something recognizably your own; familiar rituals can help you return to what actually matters.',
 'An immediate mood can masquerade as a permanent priority, or an ideal identity can make an ordinary emotional need seem inconvenient.',
 'Give both the chosen purpose and the need for emotional continuity a practical place in the same decision.'],
'Sun Mercury':[
 'Your personal direction may emerge through the act of thinking and speaking. Giving an idea a name can help it become a commitment.',
 '', '', '', '',
 'You may enjoy developing a recognizable point of view through writing, teaching, speaking, design or debate. In a demanding conversation, what is being argued can matter because it expresses who you intend to be.',
 'A criticism of an idea need not be a criticism of your identity; quick identification with a conclusion can make it harder to revise.',
 'Let your words express your values while leaving yourself room to change your mind.'],
'Sun Venus':[
 'Personal purpose and what you find beautiful, worthwhile or affectionate may feel closely intertwined.',
 'An intentional creative or social gesture can connect personal direction with enjoyment and reciprocity.',
 'You may feel torn between being true to your own priorities and maintaining an appealing relationship or pleasing audience.',
 'A sense of purpose may find an easy language in taste, affection and generous creative expression.',
 'Questions of individual recognition and shared appreciation can illuminate where your values converge with or depart from another person’s.',
 'A design, personal style, garden, artwork or carefully offered gesture might make your preferences tangible. Relationships can be especially meaningful when admiration does not require either person to give up a distinct voice.',
 'Approval and beauty are not the same as worth; maintaining an attractive image can sometimes displace the intention behind it.',
 'Make something or offer affection because you genuinely value it, not solely for the admiration it might earn.'],
'Sun Mars':[
 'Purpose and the impulse to act may be concentrated in the same direction, bringing conviction into motion before prolonged deliberation.',
 'An opportunity can become real when you choose a decisive step that expresses your own purpose.',
 'A strong wish to establish your direction can collide with urgency, competition or the need to protect a boundary.',
 'Your initiative may feel most natural when it serves a purpose you have consciously chosen, supporting endurance and visible courage.',
 'Taking action can raise the question of whose priorities are actually being served, particularly when another person asserts an equally legitimate direction.',
 'This can animate entrepreneurial projects, sport, performance, advocacy or physically involved craft. In collaboration, the ability to mobilize attention can help get an idea started when leadership leaves room for other contributors.',
 'Urgency, pride or the excitement of a challenge may substitute for deciding whether the contest matters.',
 'Direct the energy of a challenge toward a chosen objective rather than the need to prove yourself.'],
'Sun Jupiter':[
 'A sense of identity may gather around discovery, generosity and a conviction that life can expand beyond familiar limits.',
 'A new learning opportunity can help you articulate the larger purpose behind a personal decision.',
 'A compelling ideal or ambition may grow faster than your capacity to honor all its implications.',
 'Confidence in a larger purpose can make learning and sharing experience feel like natural extensions of self-expression.',
 'What you personally believe may encounter a wider philosophy or community whose expectations ask you to reconsider your own direction.',
 'In study, travel, mentoring, creative enterprises or public communication, the appeal may lie in making possibility visible and inviting others to participate. Optimism may encourage a project while it is still small.',
 'The scale of a vision can become confused with its worth, or a confident explanation can outrun the evidence.',
 'Anchor an expansive ambition in a commitment you can actually fulfill.'],
'Sun Saturn':[
 'Purpose and responsibility may become deeply linked, making earned competence and sustained effort important to how you define yourself.',
 'Realistic structure can give a cherished aim enough stability to survive an ordinary setback.',
 'The desire to express yourself may conflict with rules, time, obligations or an inner standard that feels difficult to satisfy.',
 'Discipline can feel like a natural ally of purpose: a chosen identity becomes visible through commitments you keep over time.',
 'The wish to live by your own priorities may come into focus against expectations attached to responsibility or authority.',
 'Long projects, leadership by example and developing expertise can offer a satisfying kind of continuity. A role can carry genuine authority precisely because its obligations are understood.',
 'Responsibility can become an identity, and a temporary failure can feel like a judgment on your worth.',
 'Build structures that serve the life you choose, rather than demanding that achievement justify your existence.'],
'Sun Uranus':[
 'Self-definition and the impulse to break from inherited arrangements may arise together as a need to create your own direction.',
 'Trying a different method can reveal a choice that feels more authentically yours.',
 'Pressure to conform may sharpen the need for independence, yet changing things merely to resist can work against your own purpose.',
 'Originality and a sense of personal purpose may reinforce one another, making change feel like a legitimate way to grow rather than a threat to continuity.',
 'You may discover where your individual direction differs from the values of an existing group or system when freedom becomes a concrete issue.',
 'Inventive craft, independent projects and reform-minded collaboration may offer ways to give a new possibility a clear identity. In relationships, freedom can be a condition of wholehearted participation rather than a reason to withdraw.',
 'An unconventional choice is not necessarily the most personally meaningful one.',
 'Test alternatives by the purpose they actually serve, not by how dramatically they depart from convention.'],
'Sun Neptune':[
 'Imagination and ideals may color the image you hold of your own purpose, making symbolic or creative expression especially meaningful.',
 'A private image, musical idea or act of care can help give an elusive personal purpose more recognizable form.',
 'The person you imagine you ought to become may conflict with the concrete choices and boundaries that would express your own will.',
 'An ideal can flow readily into your sense of direction, encouraging imaginative creation or a compassionate way of pursuing what matters to you.',
 'An attractive image of a vocation or another person may require a distinction between admiration, projection and your own chosen identity.',
 'Art, music, film, spiritual inquiry and service can offer ways to explore possibilities that ordinary language does not capture. Compassion may feel more purposeful when it becomes a specific contribution.',
 'An inspiring self-image or cause need not be a reliable description of reality; ambiguity can hide an unmet personal need.',
 'Give your ideals a tangible form and let verified experience refine them without erasing their meaning.'],
'Sun Pluto':[
 'Purpose and the urge for deep renewal may be closely linked, so changes in agency or influence can reshape how you understand yourself.',
 'A deliberate examination of old loyalties can help you choose what deserves your continuing commitment.',
 'A wish to define your own direction may meet struggles over ownership, authority or the fear that change will cost too much.',
 'You may find a natural relationship between purposeful action and the ability to revise an inherited identity when it stops serving you.',
 'Differences in influence can illuminate what belongs to your own authority and what you have allowed other people or institutions to define.',
 'Research, difficult creative work or a long process of rebuilding may be rewarding when it brings an underlying assumption into view. Public responsibility may raise questions about whose contributions get recognized.',
 'A desire to reclaim agency can turn ordinary disagreement into a contest over control.',
 'Separate a purpose you freely choose from the need to control how others respond to it.'],
'Moon Mercury':[
 'Feeling and thought may arrive together, making a conversation or a remembered phrase unusually expressive of an emotional experience.',
 'Putting a feeling into words can make room for a response that neither silence nor analysis alone would offer.',
 'A convincing explanation can conflict with the feeling it describes; the urge to settle meaning quickly may leave emotional needs unnamed.',
 'Language can offer a familiar bridge between emotional awareness and understanding, making listening, storytelling or personal reflection feel natural.',
 'Another account of a situation may make you notice the difference between the emotional meaning of an experience and what can be established about it.',
 'Writing, storytelling, memory, teaching and supportive listening can become meaningful forms of exchange. Personal conversations may be particularly revealing when there is room for an unfinished thought.',
 'Explaining an emotion does not automatically mean it has been fully experienced or understood.',
 'Let feelings and evidence inform the same conversation without requiring either to erase the other.'],
'Moon Venus':[
 'Affection, pleasure and emotional comfort may be closely associated, so the texture of everyday care can carry exceptional meaning.',
 'A thoughtful gesture can create an opening for reassurance and give a bond practical warmth.',
 'What makes you feel emotionally safe may sometimes differ from what you enjoy, admire or need from a relationship.',
 'Nurturing and affection can reinforce each other readily, giving a gentle creative or relational style a sense of ease.',
 'A partner’s preferences may illuminate the difference between receiving comfort and offering affection on terms freely chosen by both.',
 'Enjoyment of art, food, music, decoration or shared rituals may help create an atmosphere of care. A gift can feel meaningful because of its timing and personal history rather than cost.',
 'The desire to keep a pleasant atmosphere can obscure an honest feeling or preference.',
 'Keep intimacy and pleasure reciprocal by allowing an unwelcome feeling to have a place in an affectionate relationship.'],
'Moon Mars':[
 'Emotion may quickly become action, especially when someone or something you value needs protection.',
 'A small direct response can bring an emotional need out of silence and give it a practical expression.',
 'The need for reassurance may compete with an impulse to act immediately or defend a boundary.',
 'Feeling and initiative may support one another readily, enabling decisive care and action when an experience matters personally.',
 'Another person’s assertion can reveal the distinction between your emotional needs and the actions you choose in response to them.',
 'Physical work, lively creative activities and advocacy for loved ones can channel a need for care into recognizable effort. At home, frustrations around practical tasks may reveal needs that are difficult to express directly.',
 'A fast defensive response can feel justified before the underlying need has been understood.',
 'Name the need before choosing how to defend it; let action express care rather than replace it.'],
'Moon Jupiter':[
 'Emotional belonging and the wish to grow may become intertwined, giving shared learning or hospitality considerable personal meaning.',
 'An invitation to a new experience can offer reassurance and broaden the emotional world you know.',
 'The wish to offer encouragement or seek a wider perspective can compete with a need to acknowledge a difficult feeling in its own right.',
 'Emotional confidence can support generosity and curiosity, making unfamiliar people or experiences feel more approachable.',
 'Care for familiar bonds and enthusiasm for a larger world may become distinct needs to reconcile, especially when others rely on your support.',
 'Teaching, hospitality, travel, cultural exchange or mentoring may connect the pleasure of belonging with discovery. In close life you may enjoy creating opportunities for others to feel welcome.',
 'Generosity can turn into promises that are difficult to sustain, or a positive interpretation can arrive before a hurt has been recognized.',
 'Let reassurance support exploration without treating optimism as a duty.'],
'Moon Saturn':[
 'Emotional needs may be closely bound to dependability and duty; reliability can become an important language of care.',
 'A manageable routine or clear commitment can offer emotional steadiness without requiring feelings to disappear.',
 'A legitimate need for comfort may conflict with the standard of self-control or responsibility you expect from yourself.',
 'Emotional awareness and patient structure may readily cooperate, allowing you to offer steady care while maintaining important boundaries.',
 'The wish to be supported may become distinct from the wish to demonstrate competence when other people depend on you.',
 'Long-term family duties, reliable routines, or occupations involving patient care may give responsibility a personal meaning. In a relationship, consistency can carry more weight than conspicuous gestures.',
 'Endurance can be confused with having to manage everything alone; self-restraint need not mean denying a real need.',
 'Create dependable arrangements that leave room for both receiving care and fulfilling obligations.'],
'Moon Uranus':[
 'Feelings and independence may be closely associated, so emotional security can depend on freedom to change familiar routines.',
 'A small change to a daily or domestic arrangement may create more room to express an honest feeling.',
 'The need for continuity can collide with a demand for emotional space, novelty or liberation from an old expectation.',
 'Emotional sensitivity may readily support an inventive way of living or caring that does not need to follow inherited conventions.',
 'Closeness and autonomy may become visible as equally legitimate needs in a relationship rather than reasons to choose one over the other.',
 'Unexpected changes in routine can offer insight into what feels genuinely reassuring. Creative or community life may be particularly meaningful when differences are welcome and belonging survives a quiet interval.',
 'Distance can become a default response to discomfort, or familiarity can become a reason to resist a useful change.',
 'Negotiate freedom directly rather than expecting someone else to understand a sudden change in availability.'],
'Moon Neptune':[
 'Feeling and imagination may overlap deeply, giving symbols, atmosphere and music a powerful emotional resonance.',
 'A private creative gesture can help an otherwise indistinct feeling take a shareable form.',
 'The atmosphere of an experience may seem emotionally convincing while leaving uncertainty about what belongs to you and what belongs to someone else.',
 'Emotional awareness may flow readily into empathy, imagination or art, supporting a sensitive and expressive response to experience.',
 'Another person’s emotional atmosphere can highlight where your own need for comfort differs from an ideal of unconditional understanding.',
 'Poetry, music, photography, dreams and contemplative practices may offer languages for subtle moods. Caring relationships can benefit when sensitivity is accompanied by honest communication and consent.',
 'An impression can acquire the force of a fact, or concern for others can obscure the limits of the care you can offer.',
 'Use imagination to understand an emotion, then distinguish its personal meaning from claims about another person’s intentions.'],
'Moon Pluto':[
 'Emotional security and deep questions of influence or renewal may become closely connected, particularly around trust and belonging.',
 'A careful conversation about an inherited pattern can make a previously unspoken feeling easier to recognize.',
 'A wish to protect an important bond may compete with the need to let an old emotional arrangement change.',
 'Emotional depth may support the capacity to face difficult feelings, reconsider loyalties and develop a more deliberate sense of trust.',
 'Closeness can bring the need for security into dialogue with the power each person actually has over the relationship.',
 'Family history, memory, therapy-informed self-reflection, expressive art or personal research may help illuminate how learned patterns shape a present response. Intimate exchanges can feel meaningful when disclosure remains voluntary.',
 'Intensity can create pressure to know or manage another person’s feelings before trust has been earned.',
 'Preserve emotional privacy and consent while allowing an old expectation to change.'],
'Mercury Venus':[
 'Thought and appreciation may arrive together, making language itself a way to recognize beauty, connection and personal value.',
 'A thoughtful phrase or artistic experiment can create an opening for mutual understanding.',
 'The wish to express an honest thought may conflict with the wish to be pleasing, diplomatic or accepted.',
 'A sense of proportion and affection may naturally inform communication, encouraging elegant explanation and creative collaboration.',
 '',
 'Writing, visual design, music-related criticism, teaching and diplomacy may be satisfying when the manner of expression matches what you value. Everyday affection can appear in a well-chosen word or an attentive question.',
 'Pleasant phrasing can hide a necessary disagreement, or a clever explanation can substitute for emotional honesty.',
 'Give a valued relationship the respect of a clear thought, even if it complicates harmony.'],
'Mercury Mars':[
 'Thought and initiative may become tightly linked, so naming an obstacle can lead rapidly to action.',
 'A clear question or practical proposal can turn a disagreement into a workable correction.',
 'A thought may acquire the force of a challenge before the evidence or the other person’s view has been understood.',
 'Quick analysis and decisive initiative may work together naturally, helping an idea move from explanation into purposeful action.',
 'Discussion can bring your own argument into direct contact with someone else’s boundary or competing objective.',
 'Debate, technical problem-solving, teaching, writing, hands-on projects or strategy can channel mental and physical energy together. A clear request may be more effective than escalating an argument.',
 'Intellectual speed and assertion are not the same as accuracy; a sharp response can close a conversation that still has useful information.',
 'Turn the most important objection into an actionable proposal and give it a fair test.'],
'Mercury Jupiter':[
 'Thought and the search for a wider meaning may be closely connected, making ideas attractive because of the larger possibilities they reveal.',
 'A question raised in an ordinary conversation may open a useful path toward deeper study.',
 'Interest in an expansive conclusion may conflict with the detail, evidence or precision needed to support it.',
 'The ability to connect details and the appetite for learning may reinforce one another, making explanation and discovery feel mutually rewarding.',
 'A broad worldview may encounter a contrary detail or alternative account that asks you to reconsider its scope.',
 'Study, publishing, teaching, languages, travel or interdisciplinary work may provide settings in which you link specific experiences to a bigger picture. Mentoring can be rewarding when enthusiasm invites independent inquiry.',
 'A compelling generalization can outrun what the available facts support.',
 'Let an interesting theory earn its wider reach through careful, revisable evidence.'],
'Mercury Saturn':[
 'Thought may become closely linked to standards, responsibility and careful judgment, encouraging attention to what an explanation requires.',
 'A well-defined method can make a difficult idea easier to test or a promise clearer to fulfill.',
 'A need for exactness or fear of error may slow communication even when a provisional answer would be useful.',
 'Analysis and discipline may support one another naturally, making structured study and deliberate explanation satisfying.',
 'A desire for free inquiry may encounter the limits imposed by time, responsibility or a demanding standard of proof.',
 'Technical learning, documentation, mathematics, writing, investigation or planning can reward patient thinking. In relationships you may value words that can be relied on when circumstances change.',
 'A rigorous standard is useful until it becomes a reason never to venture a correctable thought.',
 'Distinguish a provisional idea from a final commitment and give each an appropriate level of scrutiny.'],
'Mercury Uranus':[
 'Thinking and the urge to question established arrangements may arrive together through unusual associations and rapid revisions.',
 'An unexpected question can uncover a practical alternative to a familiar assumption.',
 'An original idea can collide with the need for a shared explanation or an evidentiary standard.',
 'Intellectual curiosity and an inventive approach may reinforce one another readily, making cross-disciplinary connections especially compelling.',
 'An unfamiliar interpretation may confront conventional knowledge, revealing both the limits of the old account and the demands of a better one.',
 'Research, technology, inventive writing, experimentation and conversations across different fields may offer outlets. Explaining a new approach clearly can turn a private discovery into something other people can evaluate.',
 'Surprise or novelty alone cannot make a conclusion correct.',
 'Give an unconventional idea the same opportunity to be tested as a familiar one.'],
'Mercury Neptune':[
 'Thought may couple closely with images, associations and subtle impressions, allowing an idea to arrive before its literal explanation is clear.',
 'A metaphor or artistic experiment can offer a practical opening between intuitive understanding and communicable thought.',
 'An evocative interpretation may clash with details or evidence, especially when an impression feels more certain than it is.',
 'Imagination can flow naturally into language, supporting symbolic expression, storytelling and the ability to convey atmosphere.',
 'A vivid inner conception may meet an external account that asks you to distinguish intuition from what was actually communicated.',
 'Music, fiction, visual language, contemplative study and creative communication may offer satisfying ways to express a difficult feeling or idea. Listening can require attention to the distinction between tone and literal content.',
 'A beautiful narrative may become tempting before its claims have been established.',
 'Let metaphor reveal meaning while testing concrete conclusions against what is known.'],
'Mercury Pluto':[
 'Thought may become closely associated with the search for underlying influence, hidden assumptions and explanations that withstand difficult questioning.',
 'A well-directed question can expose a recurring problem without turning the investigation into a contest of authority.',
 'A need for deeper understanding may conflict with uncertainty or the freedom of others not to disclose every detail.',
 'Investigation and the capacity to revise an established explanation may reinforce one another, making complex research especially engaging.',
 'Another person’s account can raise questions about who sets the terms of the explanation and what evidence would change it.',
 'Research, analysis, investigative writing, archival work and careful conversation can uncover the structure beneath an apparent inconsistency. A useful insight can help restore agency when people have been speaking past one another.',
 'Attention to what is unspoken can become suspicion when an evidence gap is treated as a conclusion.',
 'Keep depth and intellectual honesty together by asking what would genuinely disconfirm a preferred explanation.'],
'Venus Mars':[
 'Affection, desire and initiative may become closely interwoven, encouraging a direct, energetic approach to what you value.',
 'A chosen gesture can connect attraction or creative pleasure with action, rather than waiting for circumstances to supply it.',
 'A wish for pleasure or reciprocity may compete with urgency, assertion or the desire to control the pace of an exchange.',
 'Affection and initiative may cooperate naturally, making creativity, playful physical expression or a direct invitation feel rewarding.',
 'Desire and another person’s pace or preferences may become clearly distinct, bringing reciprocity and boundaries into the same negotiation.',
 'Dance, visual or tactile craft, performance, lively collaboration and personal style can offer ways to express pleasure in motion. In romantic life, warmth and directness can be complementary when consent and preferences are explicit.',
 'Attraction is not agreement; the excitement of an impulse can obscure a difference in pace.',
 'Let initiative make your affection clear without treating another person’s response as something you are owed.'],
'Venus Jupiter':[
 'Beauty, affection and the wish to expand experience may be closely associated, lending enthusiasm to shared pleasure and discovery.',
 'An invitation, artistic project or act of generosity may offer a concrete opportunity for connection.',
 'Enthusiasm about a pleasurable experience can compete with the time, resources or continuity needed to sustain it.',
 'Affection and a widening perspective may reinforce one another, making generosity, aesthetic exploration and shared learning feel natural.',
 'The desire for a wider range of experiences may bring into focus what an existing bond or personal value genuinely requires.',
 'Creative enterprises, hospitality, travel, art appreciation and teaching in a shared interest may provide ways to exchange enjoyment and discovery. Generosity can feel especially meaningful when its recipient can choose how to respond.',
 'Pleasure and possibility can lead to overcommitment if their costs remain unexamined.',
 'Let generosity expand a shared experience on terms both people can sustain.'],
'Venus Saturn':[
 'Affection and values may become closely linked with reliability, discernment and the significance of promises kept over time.',
 'A small consistent gesture or clear agreement can give affection a more dependable foundation.',
 'A desire for warmth and pleasure may conflict with caution, obligations or a demanding standard of what a relationship must prove.',
 'Affection and patient commitment may naturally support one another, making attachment, careful craft and lasting aesthetic choices meaningful.',
 'Love and reliance can raise distinct questions about what is freely offered versus what is expected or owed.',
 'Careful design, skilled artisan work, preservation of valued objects and long relationships may offer satisfaction through continuity. Affection may appear in reliable actions rather than dramatic displays.',
 'Treating affection as something that must be earned or proved can turn practical responsibility into emotional withholding.',
 'Make commitment a freely chosen expression of care, not a condition for being worthy of it.'],
'Venus Uranus':[
 'Affection and originality may be closely intertwined, so the freedom to retain an individual taste or identity can matter deeply to connection.',
 'Trying a different style or agreement can create an opening for attraction, collaboration or creative invention.',
 'A wish for connection may compete with impatience at familiar roles or an impulse to preserve independence through sudden change.',
 'Individuality and affection may naturally support one another, encouraging friendships, unusual art and bonds in which differences remain welcome.',
 'Closeness can bring into view how your preference for freedom differs from someone else’s expectation of continuity.',
 'Experimental art, design, unconventional collaborations and friendships can offer settings where taste and originality develop together. Relationship agreements may benefit from direct discussion of what space means to each person.',
 'Novelty need not mean compatibility, and freedom need not require emotional unpredictability.',
 'Let an alternative arrangement be chosen together rather than treating surprise as proof of authenticity.'],
'Venus Neptune':[
 'Affection and imagination may intermingle, giving beauty, romance and symbolic expression an especially evocative quality.',
 'A creative act or compassionate gesture may turn a subtle emotional or aesthetic impression into something shareable.',
 'The relationship, artwork or ideal you picture may conflict with what people actually want and what a situation permits.',
 'Imagination can flow readily into affection and beauty, encouraging sensitive creative expression and a gentle approach to connection.',
 'An appealing ideal may become clearer when it encounters the very different needs or preferences of an actual person.',
 'Music, film, ornament, poetry and art that conveys atmosphere can offer languages for affection and imagination. In close relationships, emotional tenderness may coexist with a need for explicit preferences and honest boundaries.',
 'Idealizing someone can displace the person in front of you, especially when ambiguity feels romantic.',
 'Make room for imaginative beauty while letting mutual consent and actual experience define the relationship.'],
'Venus Pluto':[
 'Affection and the experience of power or renewal may become closely linked, making trust and meaningful commitment especially salient.',
 'A deliberate honest exchange can allow an attachment to deepen without making vulnerability compulsory.',
 'The wish for intimacy or a valued connection may compete with the wish to retain control over what could be lost.',
 'Depth and affection may readily support one another, encouraging careful creative renewal and bonds in which difficult feelings can be acknowledged.',
 'A close relationship can bring questions of autonomy, influence and the terms of reciprocity into unusually clear focus.',
 'Art that explores transformation, intimate conversation and the restoration of valued objects may offer ways to express depth. Close bonds may feel meaningful when each person remains free to choose what to reveal.',
 'Intensity cannot establish trust or consent; testing another person’s devotion can undermine the very connection you seek.',
 'Let affection be deep without making the other person responsible for proving its security.'],
'Mars Jupiter':[
 'Initiative and the appetite for growth may reinforce one another strongly, making a challenging possibility feel worth pursuing.',
 'A concrete action can turn an idea about wider opportunity into a manageable first step.',
 'An impulse to pursue a promising objective may outrun the preparation, resources or realistic scale it requires.',
 'Enthusiasm and initiative may flow readily together, encouraging exploration, advocacy, enterprise and confident practical effort.',
 'A larger conviction may bring your chosen action into contact with a competing principle or a reality that requires restraint.',
 'Sport, travel, enterprise, teaching through demonstration and projects with a shared cause can give active optimism a tangible setting. You may enjoy encouraging someone else by joining the effort rather than merely offering advice.',
 'Confidence does not eliminate cost, uncertainty or another person’s boundaries.',
 'Choose a challenge that serves a considered purpose and give the opportunity a realistic scope.'],
'Mars Saturn':[
 'Initiative and restraint may become tightly connected, giving active effort the weight of preparation and responsibility.',
 'A realistic sequence of tasks can turn a burst of effort into a repeatable achievement.',
 'The urgency to act may collide with a limit, obligation, caution or the need to earn competence over time.',
 'Will and discipline may cooperate naturally, supporting sustained work, careful physical practice and the ability to act within real constraints.',
 'The wish to make progress can meet a demand to wait, revise the approach or respect what another commitment already requires.',
 'Skilled craftsmanship, demanding exercise, technical projects and long-term enterprise can be rewarding when progress is measurable and rest is part of the plan. A well-chosen boundary can conserve energy for the work that matters.',
 'Frustration can become self-punishing effort, or restraint can become a way to avoid a correctable first step.',
 'Give effort a durable structure that measures success by progress rather than exhaustion.'],
'Mars Uranus':[
 'The impulse to act may become closely joined to the impulse for freedom, innovation and change.',
 'A practical experiment can establish an alternative without requiring the whole arrangement to change at once.',
 'Urgency and independence may collide with established limits or the need to coordinate a change with others.',
 'Initiative may flow naturally toward new methods, making inventive work and purposeful reform feel enlivening.',
 'The wish to take decisive action may encounter another person’s independence or a system whose constraints cannot simply be ignored.',
 'Inventive technical projects, improvisational performance, independent enterprise and community improvement can reward taking an unfamiliar route. In a collaboration, a demonstration may persuade more effectively than confrontation.',
 'Breaking a restriction is not the same as improving the situation; novelty or anger can displace an original intention.',
 'Test a new method in a manageable setting and make affected people part of the choice.'],
'Mars Neptune':[
 'Will and imagination may arise as a single impulse, making a vision compelling enough to act on. A cause or creative image can stir considerable motivation before its practical direction is clear.',
 'Imagination can offer a deliberate opening for action: a compassionate response, artistic experiment or modest act of service can turn an ideal into tangible effort.',
 'Desire for decisive action and attraction to an ideal may pull against one another. Motivation can fluctuate when an objective is vivid emotionally but its practical demands or boundaries remain unclear.',
 'Initiative can flow readily into imagination and empathy. Rather than relying only on force, you may find an expressive or compassionate approach gives a difficult cause momentum; artistic vision can become physical action with unusual ease.',
 'An urgent wish to act can meet an equally compelling desire to surrender to feeling or preserve an ideal. The meaningful distinction is between a cause you genuinely choose and the impulse to rescue, idealize or escape a situation.',
 'Physical creativity such as dance, music performance, sculpture, theater or movement may offer concrete ways to give imagination rhythm, texture and form. Working for an ethical or creative cause can also make effort feel personally meaningful, especially where practical care matters more than dramatic displays of strength. A contemplative practice can provide a place to clarify the ideal that motivates your action, without making any particular belief a requirement. In intimate relationships, tenderness and direct desire may complement each other when each partner can openly communicate preferences and consent.',
 'A beautiful vision can obscure the actual need, or empathy can turn into carrying responsibilities that others have not asked you to take on. Gentle intention does not automatically make an action effective.',
 'Name the actual objective, choose a manageable action and keep checking that the people involved want the help you are offering.'],
'Mars Pluto':[
 'Initiative and the drive for deep change may become concentrated in the same response, particularly when an obstacle concerns agency or influence.',
 'Mars supplies the impulse to act while Pluto highlights the underlying balance of power. A deliberate intervention may achieve more than a show of force.',
 'Determination may become entangled with the wish to overcome resistance or control the terms of a difficult change.',
 'Purposeful action and the capacity to reorganize an entrenched pattern may support one another readily, giving sustained effort a sense of depth.',
 'The wish to assert your will may meet another person’s power or an arrangement whose terms must change before progress can be mutual.',
 'Intensive training, repair, research into difficult problems or long creative projects can reward the ability to sustain effort where superficial changes do not suffice. In shared work, identifying the actual mechanism of a problem can reduce unnecessary struggle.',
 'Persistence can become pressure when the original objective has already been met or the outcome depends on someone else’s choice.',
 'Use determination to change a specific condition while preserving other people’s agency.'],
'Jupiter Saturn':[
 'Possibility and responsibility may become closely connected, linking optimism with an instinct for what can actually be sustained.',
 'A promising opportunity can take durable form when you intentionally give it resources, time and limits.',
 'The appetite for expansion may compete with caution, obligations or the time required to establish a solid foundation.',
 'Enthusiasm and discipline may cooperate naturally, allowing a broad ambition to develop through a workable structure.',
 'A desire to pursue a larger opportunity may meet existing responsibilities, highlighting a need to weigh scope against commitment.',
 'Education, enterprise, long projects and mentoring may offer ways to translate an expansive vision into realistic arrangements. Growth can be especially meaningful when it becomes accessible to other people over time.',
 'Unexamined optimism can generate commitments that feel unnecessarily restrictive later, while caution can rule out a reasonable opportunity.',
 'Choose an expansion that can be supported by the actual structure of your life.'],
'Jupiter Uranus':[
 'Growth and originality may become closely linked, giving unfamiliar systems or ideas particular appeal.',
 'An experimental alternative can open a concrete educational or collaborative opportunity.',
 'Enthusiasm about change may collide with the need to understand how an innovation actually affects the people involved.',
 'Curiosity and independence may reinforce each other naturally, making exploration of new systems and collaborative alternatives stimulating.',
 'A broad principle may meet an unexpected alternative that challenges how freedom or progress was originally understood.',
 'Independent study, technology, entrepreneurship and collaborative reform may offer settings for testing different ways of working. A new network can widen perspective when there is room to compare results.',
 'An exciting future is not evidence that a change will benefit the people it promises to help.',
 'Give an experiment a scale on which its consequences can be observed before expanding it.'],
'Jupiter Neptune':[
 'The search for meaning may intertwine closely with imagination, compassion and large ideals.',
 'A creative act, contemplative study or organized contribution can give an expansive ideal a practical opening.',
 'A compelling explanation or compassionate ambition may conflict with uncertainty, limits or the evidence needed to support it.',
 'Imagination and a sense of wider possibility may reinforce one another readily, encouraging artistic exploration and meaningful service.',
 'A broad belief may meet a vivid symbolic impression that asks for a distinction between personal significance and established fact.',
 'Music, philosophy, cross-cultural study, spiritual inquiry, art and community care may offer contexts in which imagination and discovery inform one another. Encouragement can be especially useful when it gives other people choices.',
 'Believing deeply in a vision does not establish its factual claims or make unlimited generosity sustainable.',
 'Treat an ideal as a meaningful guide while allowing evidence and practical responsibilities to refine it.'],
'Jupiter Pluto':[
 'Growth and the search for deeper influence or renewal may be closely associated, making a change in worldview feel consequential.',
 'A serious inquiry can reveal a constructive opportunity to revise an established belief or system.',
 'Large ambitions or strong convictions may compete with the need to question the authority or control behind them.',
 'A willingness to investigate and a broad search for meaning may naturally support one another, encouraging sustained learning and constructive change.',
 'A conviction about progress may encounter questions about who benefits, who holds authority and which assumptions need to be revised.',
 'Research, education, enterprise, governance or larger collaborative projects may provide settings where a deep analysis changes the scope of what seems possible. Teaching may help share insight without demanding agreement.',
 'A passionate explanation can become a source of authority that resists the very scrutiny that helped form it.',
 'Let growth enlarge other people’s capacity to choose rather than concentrate influence in your preferred explanation.'],
'Saturn Uranus':[
 'Responsibility and the impulse for change may be closely joined, making the durability of an innovation as important as its originality.',
 'A small structured experiment can establish a more flexible alternative to an old rule.',
 'Established commitments may conflict with the desire for independence, especially when people rely on the very arrangements you wish to change.',
 'Discipline and originality may reinforce one another naturally, helping an alternative acquire enough structure to endure.',
 'A need for change can encounter a serious responsibility, making it necessary to distinguish useful structure from unnecessary restriction.',
 'Technical development, reform, skilled craft and organizational work can provide settings where new methods are built into systems people can actually rely on. A well-designed prototype may reveal the advantages and costs of change.',
 'Rigid preservation and change for its own sake can both ignore the purpose a structure is meant to serve.',
 'Preserve what works and test an alternative where its benefits and responsibilities can be compared.'],
'Saturn Neptune':[
 'Responsibility and imagination may be closely associated, bringing an elusive ideal into dialogue with the conditions that can sustain it.',
 'A definite commitment can give a private vision, artistic idea or act of care a practical place in ordinary life.',
 'An ideal may conflict with limits, uncertainty or obligations that require a more concrete account of what is possible.',
 'Structure can naturally support imagination, allowing a creative or compassionate intention to take durable form through patient effort.',
 'The desire to preserve a meaningful ideal may meet a responsibility that calls for boundaries, clarity and practical evidence.',
 'Creative craft, architecture, contemplative practice, organized care and long artistic projects can provide ways to give a vision structure without stripping it of meaning. Sustainable service can depend on knowing when a commitment begins and ends.',
 'An indefinite obligation may feel meaningful while its practical demands remain unclear, or caution may prevent a worthwhile experiment.',
 'Translate a vision into an explicit, realistic commitment while allowing imagination to extend beyond the finished result.'],
'Saturn Pluto':[
 'Obligation and questions of enduring influence or renewal may be closely joined, giving structural change a serious personal significance.',
 'Examining which responsibility actually holds an arrangement together can reveal a manageable opening for change.',
 'A demanding need to preserve order may compete with a recognition that an underlying structure no longer serves its original purpose.',
 'Patient responsibility and depth of investigation may reinforce one another, supporting careful renewal of systems people depend on.',
 'A commitment to an established order may confront questions about who controls its terms and whether the burden can still be justified.',
 'Long research, restoration, rebuilding, public responsibilities and difficult organizational work can reward attention to the mechanisms that keep structures in place. Shared obligations may raise questions about who carries their cost.',
 'Responsibility can become a struggle to control the outcome, or necessary change can be indefinitely delayed in the name of security.',
 'Identify a boundary or rule that can be revised responsibly so that change preserves rather than concentrates choice.'],
'Uranus Neptune':[
 'Originality and imagination may be closely intertwined, making the vision of an unfamiliar way of living especially compelling.',
 'An inventive artistic or practical experiment can give an imaginative possibility a form others can evaluate.',
 'The desire for a different reality may clash with how people actually live, what can be established and which changes are workable.',
 'Imagination may flow naturally toward experimentation, supporting unconventional artistic expression and the search for humane alternatives.',
 'A compelling ideal may meet the demands of actual independence or the need to test whether a proposed change helps others.',
 'Experimental music, visual art, speculative design and community projects can provide settings for exploring different futures. Shared vision may become more useful when participants can evaluate an actual prototype.',
 'An arresting image of change can feel persuasive before its consequences or factual claims have been examined.',
 'Let an unusual vision invite practical testing without treating its beauty or novelty as proof.'],
'Uranus Pluto':[
 'Freedom and the urge to transform entrenched arrangements may become closely associated, raising questions about how change alters the distribution of influence.',
 'An experiment with a different rule can reveal which part of a system genuinely limits participation.',
 'The desire for a freer arrangement may collide with the wish to direct or control a deep transformation.',
 'Originality and the ability to rethink underlying structures may reinforce one another, encouraging sustained experimentation and renewal.',
 'A demand for independence may bring into view the power or institutional conditions that determine whether real choices are available.',
 'Technology, restoration of obsolete systems, research and civic collaboration may provide ways to examine power through actual changes in participation. A useful reform can widen options rather than simply replace one authority with another.',
 'A determination to transform a system can overlook the agency of the people affected by the change.',
 'Evaluate change by the choices it opens to those who live with its consequences.'],
'Neptune Pluto':[
 'Imagination and questions of deeper influence may be closely connected, giving collective images and symbols considerable personal resonance.',
 'Neptune gives an ideal imaginative force while Pluto highlights the underlying influence such an ideal can acquire. A concrete creative contribution can invite renewal without treating a symbol as evidence.',
 'A compelling vision may collide with the complexity of power and change, particularly when its meaning is treated as an authoritative explanation.',
 'Imagination and a capacity to encounter deep change may reinforce one another, supporting art or inquiry that makes difficult experiences more intelligible.',
 'An emotionally compelling ideal may confront questions about who gives it authority and what actual evidence can support its claims.',
 'Symbolic art, music, historical inquiry and collaborative reflection may offer ways to explore how stories acquire meaning and influence. Artistic work can reveal how a powerful image changes what people imagine is possible.',
 'A compelling symbol can invite certainty about matters that remain uncertain or lead a group to overlook inconvenient evidence.',
 'Use art and reflection to investigate meaning while keeping influence, observation and interpretation distinct.'],
};
const areas=['personal identity and initiative','resources and self-defined values','everyday learning and communication','home, roots and private security','creativity, pleasure and play','daily work, service and habits','close partnership and mutual agreement','shared resources, trust and vulnerability','higher learning, belief and exploration','career and public responsibility','friendships, networks and shared aspirations','solitude, inner life and private creative work'];
// A verified house contributes a specific everyday situation and a tangible
// way to examine it. These are suggestions, not facts about a person's life.
const arenaScenes=[
 ['choose a direction for a personal project','a small decision you can own'],
 ['decide what a purchase or a project is worth to you','a clear spending or time limit'],
 ['put an idea into words in an everyday conversation','a sketch, message or example for someone else to consider'],
 ['make an arrangement at home feel more workable','a conversation about what each person needs at home'],
 ['give a playful or artistic idea a visible form','a small piece of creative work'],
 ['change a work routine or a recurring obligation','one task with a realistic stopping point'],
 ['negotiate an agreement with someone close to you','a boundary or agreement both people can freely revisit'],
 ['clarify a shared commitment of money, time or trust','a specific responsibility each person accepts'],
 ['turn a broader belief or course of study into practical understanding','a concrete example that tests the larger idea'],
 ['decide how to carry out a public or professional responsibility','a clear deliverable and agreed responsibility'],
 ['give a shared aspiration a direction in a group project','a visible contribution to the group'],
 ['give a private reflection or unfinished idea some space','a private draft or period of quiet that you can choose to end']
];
const arenaFor=h=>h?arenaScenes[h-1]:null;
const symbolicFunctions={
 Sun:'your chosen direction',Moon:'your need for emotional continuity',
 Mercury:'your effort to understand and communicate',Venus:'what you value and find meaningful',
 Mars:'the impulse to act',Jupiter:'the wish to explore a wider possibility',
 Saturn:'responsibility and workable limits',Uranus:'the need for independence or a different method',
 Neptune:'an imaginative or compassionate ideal',Pluto:'the impulse to investigate and transform entrenched conditions'
};
// Use both verified arenas if different, one if shared or partially known.
// A missing endpoint supplies neither a house-specific scene nor a house claim.
function situatedAspect(kind,h1,h2,row,key){
 const x=arenaFor(h1),y=arenaFor(h2),single=x||y;
 const two=x&&y&&h1!==h2;
 const a=single?.[0],b=two?y[0]:null;
 const [bodyA,bodyB]=key.split(' ');
 const roleA=symbolicFunctions[bodyA],roleB=symbolicFunctions[bodyB];
 const example=single?.[1];
 const second=two?y[1]:null;
 const concrete=single?(two?{
  conjunction:`As you try to ${a}, ${roleA} may become intertwined with ${roleB} as you try to ${b}. One choice can carry both motives before you have separated them.`,
  sextile:`An opening might be to ${a} with attention to ${roleA}, then deliberately make room for ${roleB} as you try to ${b}. The connection requires a choice rather than happening on its own.`,
  square:`As you try to ${a}, ${roleA} may compete with ${roleB} when you also need to ${b}. The friction can expose a real constraint that neither impulse resolves alone.`,
  trine:`When you try to ${a}, ${roleA} may support ${roleB} as you ${b}. What begins in one setting can become useful in the other without having to force a connection.`,
  opposition:`You might give greater weight to ${roleA} as you try to ${a}, then recognize that ${roleB} also deserves attention when you ${b}.`
 }[kind]:{
  conjunction:`When you try to ${a}, you may find ${roleA} intertwined with ${roleB} before you have separated their motives.`,
  sextile:`When you want to ${a}, a modest first step can reveal how ${roleA} could make room for ${roleB}.`,
  square:`Trying to ${a} can bring the tension between ${roleA} and ${roleB} into focus.`,
  trine:`When you try to ${a}, ${roleA} and ${roleB} may reinforce each other so readily that their contribution is easy to overlook.`,
  opposition:`When you try to ${a}, attention may alternate between ${roleA} and ${roleB}; neither needs to erase the other.`
 }[kind]):{
  conjunction:'When those impulses arrive together, the difficulty may be recognizing which one is directing the choice.',
  sextile:'A small intentional opening may be enough to discover what the two functions can contribute to each other.',
  square:'A situation that requires both functions can expose the cost of trying to express one at the expense of the other.',
  trine:'The ease of the interaction may become visible when a familiar response gives another capacity room to develop.',
  opposition:'The contrast may become clearest when you consider the need that a one-sided choice leaves out.'
 }[kind];
 const next=single?{
  conjunction:`Before committing, use ${example} to distinguish the two motives and decide what their shared effort should serve.`,
  sextile:`Begin with ${example}; ${second?'then see whether '+second+' opens a useful connection.':'notice whether the small opening is worth developing.'}`,
  square:`Let ${example} make one demand concrete${second?', and use '+second+' to identify the other':''}; revise the approach rather than trying to overpower the conflict.`,
  trine:`Make the ease intentional through ${example}${second?' and '+second:''}, and check what actually improved rather than assuming the connection worked.`,
  opposition:`Give each legitimate need a place in the decision${second?' through '+example+' and '+second:' through '+example}; make room to revisit an agreement.`
 }[kind]:{
  conjunction:'Name the two motives separately before deciding what their combined energy should serve.',
  sextile:'Choose one modest opening and see whether it produces a useful result before expanding the commitment.',
  square:'Separate the competing demands, then test one adjustment instead of forcing the original approach.',
  trine:'Use the ease deliberately and check whether it produces the intended result.',
  opposition:'Give each perspective a legitimate place in the decision and negotiate the terms rather than choosing a permanent winner.'
 }[kind];
 const angleRisk={
  conjunction:'When both impulses feel like one, it can be difficult to notice when either has become excessive.',
  sextile:'A possibility can remain only a possibility if no deliberate step is taken.',
  square:'Forcing one side to prevail may intensify the very tension you are trying to resolve.',
  trine:'What comes easily can become habitual even when the result no longer serves its purpose.',
  opposition:'Swinging from one need to the other can leave both incompletely addressed.'
 }[kind];
 // The broad pair-specific teaching examples remain available when houses
 // are unknown. In a verified arena, prefer one concise pair lens plus the
 // situated interaction, rather than reciting every possible domain.
 const pairExample=row[5].match(/^.*?[.!](?= |$)/)?.[0]||row[5];
 const tailored=key==='Mars Neptune'?{
  conjunction:['A compelling artistic image or cause may mobilize you before you can tell whether the impulse is desire, inspiration or obligation.','The intensity of the vision can disguise what is actually motivating the effort.','Name what the fused impulse is serving before you make a promise or put your energy behind it.'],
  sextile:['An expressive experiment or small act of care could give an ideal a real opening without requiring a dramatic commitment.','An attractive possibility may remain imagined, or enthusiasm may carry you past the modest opportunity actually available.','Try one manageable gesture and let its real effect determine whether to continue.'],
  square:['A vivid ideal can be difficult to translate into action. You may alternate between pressing for a practical result and retreating into imagination when the result falls short of the vision.','Pushing harder at an unclear goal may create frustration rather than clarity.','Give the idea a small tangible form, ask whether it conveys what you intended, and refine the goal before committing more effort.'],
  trine:['An expressive or compassionate approach can help translate an idea others struggle to articulate into a form they can experience. Dance, music or sculpture can be satisfying examples of that movement from imagination to action.','Ease can conceal an assumption that your version of a shared vision is everybody else’s, or lead to carrying responsibilities others have not asked you to take on.','Listen before committing; check whether the people involved welcome your contribution and whether it has the intended effect.'],
  opposition:['The desire to act can encounter a wish to protect an ideal or leave room for feeling. The tension may become clearer when a compassionate intention is separated from a commitment you actually choose.','An impulse to rescue or to withdraw can crowd out a direct statement of what you can freely offer.','Name the two needs and agree on what is wanted, rather than treating either self-assertion or compassion as the enemy.']
 }[kind]:null;
 // A few authored contrasts for the original editorial review cases make
 // the bridge between these particular actors and arenas explicit. Other
 // cases use the same verified scene contract rather than fabricated detail.
 const authored=key==='Mars Neptune'?({
  'trine:11:3':{
   expression:'In a group project, someone might struggle to articulate a shared vision. You could translate it into a sketch, a musical phrase or a simple demonstration that gives the conversation direction. Physical art such as dance or sculpture can take the same movement from imagination to expression into a collaborative setting.',
   integration:'Listen to the people involved before deciding what the vision needs. Offer a small creative contribution and check whether it communicates what the group actually wants.'
  },
  'square:12:3':{
   expression:'A privately held ideal may feel vivid, yet become difficult to communicate when someone asks for a practical explanation. You might push for an outcome or retreat into imagination instead of finding out where the explanation breaks down.',
   integration:'Give the idea a small tangible form in private, then ask someone whether your explanation conveys what you intended. Refine the goal before committing more effort.'
  },
  'trine:5:9':{
   expression:'In a creative project, improvisation might help you explore a philosophical idea that is difficult to explain abstractly. A drawing, a composition or a playful experiment could give the idea a form you can study and revise.',
   integration:'Choose one artistic experiment that gives the larger idea a tangible form. Observe what the result reveals about the idea instead of taking the ease of creation as proof of the belief.'
  }
 }[`${kind}:${h1}:${h2}`]):null;
 const expression=authored?.expression||((tailored?.[0]||(single?pairExample:row[5]))+' '+concrete);
 const shadow=tailored?.[1]||angleRisk+' '+row[6];
 const integration=authored?.integration||((tailored?.[2]||row[7])+' '+next);
 return {expression,shadow,integration};
}
const allowedPair=(key,kind)=>!['Sun Mercury','Sun Venus'].includes(key)?(key!=='Mercury Venus'||['conjunction','sextile'].includes(kind)):kind==='conjunction';
const outer=new Set(['Uranus','Neptune','Pluto']);
export const aspectConventionSource={id:'traditional-aspects',label:'Traditional major aspect symbolism',description:'Aspect geometry comes from the calculated chart; the reading is original symbolic interpretation of the planetary pair, not an observed event, diagnosis or prediction.',url:'https://www.astro.com/astrology/in_aspect_e.htm'};
export const aspectOrbText=orb=>{if(orb>0&&orb<.01)return '<0.01°'; if(orb!==1&&orb.toFixed(2)==='1.00'){for(let n=3;n<=12;n++){const t=orb.toFixed(n);if(Number(t)!==1)return t+'°';}return String(orb)+'°';}return orb.toFixed(2)+'°';};
const houseOf=(member,sectors)=>Number.isInteger(member.house)&&areas[member.house-1]&&sectors.some(h=>(h.kind==='house'||h.kind==='calculated')&&h.number===member.house&&h.sign===member.sign)?member.house:null;
const join=(a,b)=>a+' and '+b;
export function buildAspectNarrative(fact,members,sectors=[]){
 const kind=fact?.type,idx=kinds.indexOf(kind);
 if(idx<0||!Number.isFinite(fact.orb)||fact.orb<0||fact.orb>limits[kind]||!Array.isArray(fact.bodies)||fact.bodies.length!==2||new Set(fact.bodies).size!==2||!Array.isArray(members)||members.length!==2)return null;
 const ordered=[...members].sort((a,b)=>bodies.indexOf(a?.body)-bodies.indexOf(b?.body));
 const [a,b]=ordered;
 if(!a||!b||!fact.bodies.every(body=>ordered.some(p=>p?.body===body))||!placementExpression[a.body]?.[a.sign]||!placementExpression[b.body]?.[b.sign])return null;
 const key=a.body+' '+b.body;
 if(!allowedPair(key,kind))return null;
 const row=pair[key],mechanism=row?.[idx];
 // Sun–Mercury and Mercury–Venus have geometric constraints because of their
 // orbital elongations. Do not fabricate unsupported distant configurations.
 if(!mechanism)return null;
 const h1=houseOf(a,sectors),h2=houseOf(b,sectors);
 const first=mechanism;
 const scope=h1&&h2?(h1===h2?'Both placements occupy verified House '+h1+', bringing this interplay into '+areas[h1-1]+'.':'In your chart, '+a.body+' in House '+h1+' brings '+areas[h1-1]+' into dialogue with '+b.body+' in House '+h2+', highlighting '+areas[h2-1]+'.'):h1||h2?((h1?a.body:b.body)+' occupies verified House '+(h1||h2)+', bringing this relationship into '+areas[(h1||h2)-1]+'. The other house is not verified.'):'';
 const actionA=placementExpression[a.body][a.sign],actionB=placementExpression[b.body][b.sign];
 const bridges={
  conjunction:'These styles may converge in a single response: you may '+actionA+', while also seeking to '+actionB+'.',
  sextile:'One practical opening may be to '+actionA+' and deliberately make room to '+actionB+'.',
  square:'Tension may become tangible when you want to '+actionA+' but also need to '+actionB+'.',
  trine:'A familiar way to express the relationship may be to '+actionA+' and use that momentum to '+actionB+'.',
  opposition:'A decision may highlight the contrast between wanting to '+actionA+' and needing to '+actionB+'. Both perspectives can remain legitimate.'
 };
 const context=[a.body+' in '+a.sign+' and '+b.body+' in '+b.sign+' give this relationship its particular style.',scope,bridges[kind],outer.has(a.body)&&outer.has(b.body)?'Both planets move slowly; people born around the same period may share this aspect. The verified chart context provides a more individual lens.':''].filter(Boolean).join(' ');
 const {expression,shadow,integration}=situatedAspect(kind,h1,h2,row,key);
 const final=shadow+' '+integration;
 return {paragraphs:[first,expression,context,final],intro:first+' '+a.body+' in '+a.sign+' and '+b.body+' in '+b.sign+' provide the placement context.',expression,context,shadow,integration,evidence:{aspect:fact.label||a.body+' '+kind+' '+b.body,orb:aspectOrbText(fact.orb),placements:ordered.map((p,i)=>({id:p.id||'placement-'+p.body.toLowerCase(),body:p.body,sign:p.sign,house:[h1,h2][i]})),houseIds:[...new Set([h1,h2].filter(Boolean).map(h=>'house-'+h))],summary:join(a.body+' in '+a.sign,b.body+' in '+b.sign)+' · measured '+kind+' · '+aspectOrbText(fact.orb)+' orb'+(h1||h2?' · verified house context where shown':'')+'. Original symbolic reading; examples illustrate possibilities, not observed events.'}};
}
export const supportedAspectNarratives=Object.freeze(Object.fromEntries(Object.entries(pair).map(([key,row])=>[key,kinds.filter((k,i)=>!!row[i]&&allowedPair(key,k))])));

// Compass works from the validated reading model, not an independently
// reconstructed chart. All cited endpoints must be calculated source facts.
export function measuredAspectNarrativeFromReading(theme,reading){
 if(reading?.scope==='illustrative'||!theme||!Array.isArray(reading?.sourceReferences))return null;
 const facts=reading.sourceReferences.filter(f=>f.kind==='calculated');
 const edge=facts.find(f=>f.id===theme.focusId&&f.bodies?.length===2&&!f.id.startsWith('pattern-'));
 if(!edge||!theme.evidenceReferences?.includes(edge.id))return null;
 const members=edge.bodies.map(body=>facts.find(f=>f.body===body&&theme.evidenceReferences.includes(f.id)));
 return buildAspectNarrative(edge,members,facts.filter(f=>f.number&&f.id==='house-'+f.number&&theme.evidenceReferences.includes(f.id)));
}
