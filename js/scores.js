// REDLINE - the big scores. Every chapter has one, and it pays for about half of the next home.
// hm = the home you need. pay = everything in there added up. prize = something you can't buy anywhere.
// setups: what you do before the night. must: 1 means you can't go without it, the rest make the night easier.
//   case  look around the place          fetch  get a piece of gear: buy it, or take it from the people who have it
//   steal bring Gerald a certain ride     mark   pick somebody's pocket        tail  follow a truck       cut  break a few boxes
// banter = what gets said on the ride there. head and sub = the front page the next morning.
'use strict';
const JOBS = {
  laundry: {
    hm: 1, place: 'Squeaky Clean Laundromat', title: 'Dirty Money', say: 'Everybody thinks it’s just a laundromat. That’s the whole idea.', name: 'Squeaky Clean, the laundromat', short: 'Squeaky Clean', pay: 10500, solo: 1, cams: 2, box: 'Phone box', cut: 'Cut the phone line', news: 'laundry', back: 1,
    text: 'A gang called Tidewater washes its money here. It all sits in one safe. You go in alone, and nobody takes a cut.', prize: { id: 'van', name: 'The laundry van', text: 'Holds 8 bags. Nobody ever looks at it twice.' },
    setups: [
      { id: 'case', type: 'wash', must: 1, name: 'Do your laundry', text: 'Bring some dirty clothes, sit down and wait for the washer like everybody else. Look around while it spins.', perk: 'You’ll know where every camera is.' },
      { id: 'picks', type: 'fetch', must: 1, name: 'Get lock picks', text: 'The black market sells them. Or take a set off the Tidewater guys, if you like a fight.', perk: 'Opens the safe.', gear: 'picks', g: 1, n: 3 },
      { id: 'ride', type: 'steal', name: 'Take their van', text: 'Squeaky Clean has its own van, with a driver who isn’t paying attention. Bring it to me.', perk: 'The guy out back will wave you right in.', car: 'washvan' }],
    pitch: [['Gerald', 'You want something bigger than parking meters? Squeaky Clean, up here in the Yards. Nine washers and no customers.'], ['Gerald', 'It’s a front. Tidewater runs all their money through that place, and it sits in one safe until somebody picks it up.'], ['Gerald', 'We’re going to pick it up first. But not today. Today we get ready.']],
    ready: 'That’s all of it. Come see me. Tonight’s the night.', banter: [['Gerald', 'You’re on your own in there, but I’ll be in your ear the whole time.'], ['Gerald', 'Their guy comes to collect at midnight. Be gone before that.'], ['Gerald', 'Start up a washer if you need some noise. Nobody hears anything over nine washers.']],
    done: 'Clean money, finally. And you didn’t have to split it with anybody. That’s most of an apartment in Southgate right there.', head: 'LAUNDROMAT CLEANED OUT', sub: 'Owner says nothing was taken, asks for it back',
  },
  jewel: {
    hm: 2, place: 'Sterling & Sons', title: 'The Sterling Star', say: 'One diamond. One vault. And doors that only close.', name: 'Sterling & Sons, the jewelry store', short: 'Sterling & Sons', pay: 36000, star: .35, cams: 3, box: 'Alarm box', cut: 'Cut the alarm', news: 'heist', back: 1, ways: 1,
    text: 'The biggest diamond in Southgate sits in their vault, and there’s a whole store in front of it.', prize: { id: 'gold', name: 'Old Sterling’s pistol', text: 'Solid gold, and it hits like a truck. He kept it under the counter.' },
    setups: [
      { id: 'case', type: 'case', must: 1, name: 'Look around', text: 'Walk in like a customer with your gun away. Find the cameras, the alarm box, the guard and the back door.', perk: 'You’ll know where every camera is.' },
      { id: 'ride', type: 'lure', must: 1, name: 'Get towed', text: 'Those steel shutters need a tow truck. So leave a car in a no parking zone, walk away, and wait for one to show up.', perk: 'Your way out.', car: 'tow' },
      { id: 'lines', type: 'cut', name: 'Cut the phone lines', text: 'Three phone boxes around the store. Cut all of them before the phone company notices.', perk: 'Cops take 30 seconds longer.', n: 3 },
      { id: 'key', type: 'mark', name: 'Lift the manager’s key', text: 'He takes a walk every day with the vault key in his back pocket. Get behind him and take it.', perk: 'The vault opens right away.', who: 'The manager' }],
    pitch: [['Gerald', 'Sterling and Sons. Down here in Southgate. You know what’s in that vault? The Sterling Star. Biggest diamond this side of the river.'], ['Gerald', 'Thing is, when their alarm goes off, steel shutters drop on every window and every door. You get locked in with the cops outside.'], ['Gerald', 'So we bring our own door. Get everything ready, and we’ll go in together.']],
    ready: 'That’s everything for the Sterling job. Come see me. Bring whoever you trust.', banter: [['Driver', 'I’ll be outside with the tow truck. When you hear me honk, get away from the front window.'], ['Shooter', 'If anybody pulls a gun in there, let me worry about it.'], ['Hacker', 'I can loop their cameras for a bit. Not forever.'], ['Safecracker', 'I’ve waited years to meet that vault.'], ['Gerald', 'Grab everything you can before you touch the Star. Once you lift it, the shutters drop.']],
    done: 'You should’ve seen their faces when that truck came through the window. That’s half a rowhouse across the river, friend. Now go get the other half.', head: 'STAR STOLEN', sub: 'Tow truck found parked inside jewelry store',
  },
  convoy: {
    hm: 3, place: '', title: 'The Money Truck', say: 'Nine tons of steel, and it’s never once been late.', name: 'The money truck', short: 'the money truck', pay: 80000, news: 'convoy',
    text: 'Every night an armored truck drives across the Lower East with two cars guarding it. One night it won’t get there.', prize: { id: 'truck', name: 'The money truck', text: 'It’s yours now. Slow, ugly, and nearly impossible to stop.' },
    setups: [
      { id: 'route', type: 'tail', must: 1, name: 'Follow the truck', text: 'It’s out driving right now. Stay close enough to see it, and far enough that they don’t see you.', perk: 'You’ll know which way it goes.', car: 'armor' },
      { id: 'ride', type: 'load', must: 1, name: 'Take out the trash', text: 'Get a garbage truck. Then drive over six piles of trash, because a full one hits a lot harder than an empty one.', perk: 'Hits it hard enough to stop it.', car: 'garbage' },
      { id: 'boom', type: 'fetch', name: 'Get breaching charges', text: 'The black market has them. So do some guys by the river who really shouldn’t.', perk: 'Blows the back doors off in seconds.', gear: 'charges', g: 2, n: 4 },
      { id: 'radio', type: 'plant', name: 'Bug two patrol cars', text: 'They park and eat donuts. Stick a bug under each car while nobody’s looking back, and we’ll hear everything they say.', perk: 'Cops take 30 seconds longer.' }],
    pitch: [['Gerald', 'Banks are hard. You know what’s easier? The truck that brings them the money.'], ['Gerald', 'Nine tons, two guards inside, two cars around it. It never stops. So you make it stop.'], ['Gerald', 'Learn the route first. Then find something bigger than a truck to hit it with.']],
    ready: 'The truck rolls tonight. So do we. Come see me.', banter: [['Driver', 'Hit it from the side. The front’s solid steel.'], ['Shooter', 'I’ll take the guards. You take the wheel.'], ['Gerald', 'Once those doors open, somebody’s going to call it in. Bag it fast.'], ['Hacker', 'If anything in there’s got a tracker on it, I’ll need a minute.']],
    done: 'They had nine tons of steel and we had a garbage truck. I’m going to tell people about this when I’m old. Older.', head: 'NINE TONS, NO MONEY', sub: 'Armored truck hit by garbage truck, police call it trash',
  },
  train: {
    hm: 4, place: '', title: 'The Night Train', say: 'It comes through Millbrook every night, and it never stops. Tonight you’re getting on.', name: 'The night train', short: 'the night train', pay: 130000, news: 'train',
    text: 'Nine cars, a lot of guards, and one car full of gold. It crosses Millbrook every night and never stops.', prize: { id: 'iron', name: 'The Iron Horse', text: 'Built out of train parts. It drives through almost anything.' },
    setups: [
      { id: 'ride', type: 'catch', must: 1, name: 'Catch the orange truck', text: 'There’s an orange pickup around here that somebody made very fast, and he won’t give it up. Shoot his tires out, or ram him till he stops.', perk: 'Fast enough to catch a train.', car: 'pickup', col: '#e0702a' },
      { id: 'suit', type: 'dog', name: 'Find Biscuit', text: 'The conductor lost his dog. Bring him back, and he’ll be so happy he won’t notice his keys are gone. Don’t run at the dog.', perk: 'The doors on the train are already open.' },
      { id: 'lines', type: 'code', name: 'Change the signals', text: 'Three signal boxes along the way. Copy the pattern in each one, and the train has to slow down.', perk: 'The train goes slower.', n: 3 }],
    pitch: [['Gerald', 'You hear that, out past the corn? Every night, same time. That train’s got a car on it that isn’t on any list.'], ['Gerald', 'Gold. It goes from one bank to another, and it never stops moving. So we don’t stop it. We get on.'], ['Gerald', 'You drive next to it, and you jump. Don’t look down. I’m told that’s important.']],
    ready: 'The train’s on time tonight. So are we. Come see me.', banter: [['Driver', 'I’ll hold it steady. You just jump.'], ['Shooter', 'Nine cars. That’s nine doors somebody could be standing behind.'], ['Gerald', 'When you get to the gold, throw the bags off the side. I’ll be driving along behind you.'], ['Hacker', 'If they get a call out from that train, we’re done. Cut the radio first.']],
    done: 'I was driving behind a train catching gold. At my age. That was the best night of my life, and I’m not telling my doctor.', head: 'GOLD TRAIN ARRIVES EMPTY', sub: 'Railroad says it left full',
  },
  museum: {
    hm: 5, place: 'City Museum', title: 'The Crown', say: 'Nobody’s worn that crown in nine hundred years. That ends tonight.', name: 'The City Museum', short: 'the museum', pay: 215000, star: .5, cams: 3, box: 'Power box', cut: 'Cut the power', news: 'museum',
    text: 'A king’s crown, in a room full of lasers, in a building full of guards. You go in with the lights off.', prize: { id: 'crown', name: 'The crown', text: 'Gerald’s buyer only wanted the jewels out of it. You get to wear the rest.' },
    setups: [
      { id: 'case', type: 'photo', must: 1, name: 'Take the tour', text: 'It’s open during the day. Bring a camera, and take pictures of all the stuff they don’t put on postcards. Not while a guard’s looking.', perk: 'You’ll know where every camera is.' },
      { id: 'nvg', type: 'duel', must: 1, name: 'Win the night vision', text: 'We’re killing the power, so you need to see in the dark. Big Lorne has a pair, and he’ll fight you for them. No guns. Or buy one.', perk: 'You can see. They can’t.', gear: 'nvg' },
      { id: 'suit', type: 'fender', name: 'Have a little accident', text: 'One of the night guards drives to work. Tap his car, and take his badge off the seat while he’s crying about the dent. Tap it, I said.', perk: 'Guards take a lot longer to notice you.', car: 'sedan', col: '#3a4a6e' },
      { id: 'fake', type: 'forge', name: 'Make a fake crown', text: 'I know a goldsmith who’ll make a perfect copy. He needs gold for it, so bring him three pieces of jewelry in a bag.', perk: 'Swap it in and the plate never knows.' }],
    pitch: [['Gerald', 'You ever been to a museum? Me neither. But they’ve got a crown in there worth more than this whole hill.'], ['Gerald', 'Lasers run on their own battery. The guards don’t. We cut the power and they’re walking around in the dark.'], ['Gerald', 'The crown sits on a plate that feels weight. Lift it wrong and the whole building wakes up. So we plan this one right.']],
    ready: 'Everything’s here. I even wore a nice shirt. Come see me and we’ll go to the museum.', banter: [['Hacker', 'Backup power comes on by itself after a while. I can’t stop that.'], ['Safecracker', 'Slow hands on that plate. Slower than you think.'], ['Shooter', 'No shooting till it goes wrong. Then a lot of shooting.'], ['Gerald', 'I’m hearing somebody else asked about that crown this week. Don’t like that.']],
    done: 'A king wore that thing. Now some guy from the Flats does. Look around, you can see the whole inner city from up here. That’s next.', head: 'WHO TOOK THE CROWN?', sub: 'Museum opens new exhibit, it’s an empty box',
  },
  printer: {
    hm: 6, place: '', title: 'Fresh Ink', say: 'You’re not stealing the money tonight. You’re making it.', name: 'The print works', short: 'the print works', pay: 330000, news: 'printer',
    text: 'Somebody on Paper Row is printing perfect hundred dollar bills. We’re going to borrow the machines for one night.', prize: { id: 'press', name: 'Your own press', text: 'It sits in your basement and prints. Money shows up in your safe while you play.' },
    setups: [
      { id: 'paper', type: 'stops', must: 1, name: 'Take the paper van', text: 'Money needs special paper. A yellow van delivers it. The driver leaves it alone for a few seconds every time he stops.', perk: 'Paper for the presses.', car: 'van', col: '#d8c23a' },
      { id: 'ink', type: 'carry', name: 'Carry the green ink', text: 'Not just any green. That green. Some people by the mills have a full drum of it. You’ll have to walk it out, and you can’t run with that thing.', perk: 'The presses are already full of ink.' },
      { id: 'suit', type: 'search', name: 'Dig through their trash', text: 'They threw a printing plate away because it had a scratch on it. It’s in one of six dumpsters. Wear gloves.', perk: 'One less plate to find inside.' },
      { id: 'lines', type: 'call', name: 'Be their boss', text: 'The guys who protect that place have never met old man Harlan. They’ve only talked to him on the phone. He’s loud and he never says please.', perk: 'Their friends take longer to show up.' }],
    pitch: [['Gerald', 'I got two of the same bill last week. Same number on both. You know what that means? Somebody around here is an artist.'], ['Gerald', 'Harlan Print Works. Newspapers upstairs. Downstairs, something nicer.'], ['Gerald', 'So here’s my idea. We don’t take what they’ve got. We walk in, turn everything on, and print our own. You just have to keep the machines running.']],
    ready: 'Paper’s here. I’ve been smelling it all day. Come see me, we’re going to print some money.', banter: [['Gerald', 'Three presses. They’re old, and they stop all the time. When one stops, somebody has to go hit it.'], ['Shooter', 'You print. I’ll watch the doors.'], ['Hacker', 'Do we get to put our faces on them? No? Fine.'], ['Safecracker', 'All my life I’ve been opening boxes to get to it. You can just make it?']],
    done: 'It’s still warm. Feel that. It’s still warm! I’m keeping one of these forever.', head: 'MONEY FOUND TO BE FAKE', sub: 'Bank says it’s the best fake money it has ever seen',
  },
  casino: {
    hm: 7, place: '', title: 'The House Always Wins', say: 'The house always wins. Tonight, you’re the house.', name: 'The Lucky Nine', short: 'the Lucky Nine', pay: 500000, news: 'casino',
    text: 'The biggest casino on the Strip. You go in through the front, dressed up, and you leave through the kitchen.', prize: { id: 'limo', name: 'The High Roller', text: 'The owner’s own car. Long, red, and very hard to hurt.' },
    setups: [
      { id: 'suits', type: 'wear', must: 1, name: 'Dress up', text: 'You can’t walk in there looking like that. Go buy something nice and put it on. A suit. A tux. No hoodies.', perk: 'You look like you belong there.' },
      { id: 'suit', type: 'drive', name: 'Drive the pit boss', text: 'He needs a ride to work, and he hates bad drivers. Get him there without a scratch and he’ll give you his pass.', perk: 'You can walk right into the back.', car: 'lux' },
      { id: 'drill', type: 'practice', name: 'Practice on the safes', text: 'Walt’s brother has three safes just like theirs. Open all of them in 32 seconds and you’re ready.', perk: 'Gets through the vault door faster.' }],
    pitch: [['Gerald', 'The Lucky Nine. I lost my car in there once. And my other car.'], ['Gerald', 'Front door, nice suit, big smile. You play a little, so nobody wonders why you’re there. Then you go where the money goes.'], ['Gerald', 'The vault’s under the building, behind a hallway full of lasers. And when you’re done, you leave with the dirty dishes.']],
    ready: 'You clean up nice. Almost. Come see me, we’re going to the casino.', banter: [['Gerald', 'Walk. Don’t run. People with money never run.'], ['Hacker', 'There’s a camera on every table. Get me to that camera room and I’ll fix it.'], ['Shooter', 'Can I play one hand? No? Okay.'], ['Safecracker', 'I’ve wanted to see that vault for years. I’m wearing my good gloves.']],
    done: 'I’ve lost so much money in that place. And tonight I got it all back, with a little extra. I might cry. Don’t look at me.', head: 'THE HOUSE LOST', sub: 'Casino owner seen looking under the couch',
  },
  movie: {
    hm: 8, place: '', title: 'Take One', say: 'They’re shooting a movie about a heist. Nobody will even notice a real one.', name: 'Silverline Studios', short: 'the studio', pay: 700000, news: 'movie',
    text: 'They’re filming a heist movie, and the jewels in it are real. The guards will think you’re the actors.', prize: { id: 'stunt', name: 'The stunt car', text: 'Made to be crashed for a living. It really doesn’t mind.' },
    setups: [
      { id: 'script', type: 'simon', must: 1, name: 'Audition for the part', text: 'You can’t act if you’re not in the movie. The director does something, you do the same thing. Easy.', perk: 'You know your lines.' },
      { id: 'props', type: 'targets', name: 'Win the prop guns', text: 'The prop master lends his fake guns to anybody who can shoot. Hit 8 out of 10 with a paint gun.', perk: 'You can hold a gun in there and nobody minds.' },
      { id: 'ride', type: 'gates', name: 'Do the stunt', text: 'Their stunt driver called in sick. Drive through 8 burning hoops in time and you’ve got a camera van waiting for you.', perk: 'You leave in the camera van, and nobody looks twice.' },
      { id: 'lines', type: 'gossip', name: 'Start a rumor', text: 'Tell six people in the street that the star’s down at the beach. Everybody goes there. So do the cops.', perk: 'Cops take 30 seconds longer.' }],
    pitch: [['Gerald', 'They’re making a movie down at Silverline. It’s about a crew that steals a bunch of jewels. You see where I’m going with this?'], ['Gerald', 'The star won’t wear fake ones. So the jewels are real, and they’re in a real vault, behind a fake bank.'], ['Gerald', 'You walk in with a mask and a gun and everybody will clap. That’s the plan. That’s really the whole plan.']],
    ready: 'I read the script. The ending’s bad. Ours is better. Come see me.', banter: [['Gerald', 'If somebody yells action, just go with it.'], ['Shooter', 'What’s my motivation? ...What? I took a class.'], ['Hacker', 'There’s a fake vault and a real vault. Please rob the real one.'], ['Driver', 'I did stunts for a summer. Ask me about the horse sometime.']],
    done: 'They kept filming the whole time. The director told a newspaper it’s the best scene he’s ever shot. We’re in a movie!', head: 'BEST SCENE EVER WAS REAL', sub: 'Director says they are keeping it in',
  },
  yacht: {
    hm: 9, place: '', title: 'Going Down', say: 'Nice boat. Shame about what’s going to happen to it.', name: 'The yacht', short: 'the yacht', pay: 1000000, news: 'yacht',
    text: 'A man who owns half the harbor is throwing a party on his boat. His money’s downstairs. The boat’s not going to make it.', prize: { id: 'card', name: 'The captain’s card', text: 'Show it to anybody who buys things in this city. They all pay you 10% more.' },
    setups: [
      { id: 'suits', type: 'who', must: 1, name: 'Find Mr. Vale', text: 'You need an invitation, and he’s got one in his jacket. We know what he’s wearing. We don’t know his face.', perk: 'You’re on the list.' },
      { id: 'boom', type: 'fish', name: 'Fish up the key', text: 'Their captain dropped the safe room key off a pier. He looked for it for ten minutes and went to lunch. Bring patience.', perk: 'Opens the safe room right away.' },
      { id: 'pump', type: 'rush', name: 'Deliver a pump', text: 'It’s a good pump, but it leaks, and it’s full. Get it to the boat before it’s empty.', perk: 'The boat sinks slower.' }],
    pitch: [['Gerald', 'You see that boat out there? The one with the band on it? That’s Victor Sable’s. He takes ten percent of everything that goes through this harbor.'], ['Gerald', 'Tonight he’s having a party. Everybody’s upstairs, looking at each other’s watches. The money’s downstairs, next to the engines.'], ['Gerald', 'One thing. To get into that room, you’ve got to stop the engines. And that boat’s old. It might not like that.']],
    ready: 'I ironed a shirt for this. Come see me, we’re going to a party.', banter: [['Gerald', 'Smile. Eat something small. Don’t talk about boats, they’ll know.'], ['Shooter', 'I can’t swim. I should have said that before.'], ['Hacker', 'If your feet get wet, stop what you’re doing and leave.'], ['Driver', 'I’ll be on the pier. If I see it getting lower, I’m honking.']],
    done: 'The whole boat! You sank the whole boat! I asked you to steal some money, and you took away the ocean’s nicest boat!', head: 'PARTY ENDS EARLY', sub: 'Everybody made it off. The boat did not',
  },
  evidence: {
    hm: 10, place: '', title: 'Lost and Found', say: 'Everything they ever took from anybody is in one building. Let’s go get it back.', name: 'Police Evidence', short: 'the evidence building', pay: 1400000, news: 'evidence',
    text: 'It’s where the cops keep everything they take. Cash, gold, guns. And somewhere in there, a file with Tino’s name on it.', prize: { id: 'badge', name: 'A real badge', text: 'It’s got somebody else’s name on it. Cops lose track of you a lot faster.' },
    setups: [
      { id: 'uniform', type: 'eaves', must: 1, name: 'Pick up the uniforms', text: 'Four police uniforms are at the dry cleaner’s, under some cop’s name. Listen to those two over there until you know which one.', perk: 'You look like cops.' },
      { id: 'suit', type: 'arrest', name: 'Get arrested', text: 'Do something dumb and let them cuff you. They’ll walk you right through the building. Leave your cash at home.', perk: 'One less card to find inside.' },
      { id: 'ride', type: 'decoy', name: 'Order a SWAT van', text: 'Call in a fake robbery from a payphone. They all run inside, and the van’s sitting there by itself for 20 seconds.', perk: 'You leave in a SWAT van.', car: 'swat' },
      { id: 'power', type: 'block', name: 'Block the streets', text: 'Leave something big across two streets by city hall. A bus, a van, a truck. Not your own. Then nobody’s driving anywhere.', perk: 'Cops take 30 seconds longer.' }],
    pitch: [['Gerald', 'You ever wonder where it all goes? When they catch somebody, and take everything they have? I do. I had a really nice watch once.'], ['Gerald', 'One building. Three floors of cages. Thirty years of other people’s stuff, and nobody ever comes back for it.'], ['Gerald', 'And there’s a file in there about your friend Tino. Who called it in, what they said. I thought you might want to read it.']],
    ready: 'You look terrible in that uniform. Perfect. Come see me.', banter: [['Gerald', 'Walk like you’re tired and your feet hurt. That’s how they walk.'], ['Shooter', 'My mother would faint if she saw me in this.'], ['Hacker', 'If anybody asks, we’re from the other building. Every place has another building.'], ['Gerald', 'And if you see a gold watch with a scratch on it, bring me that watch.']],
    done: 'You found my watch. Thirty years. It’s still got the scratch. I don’t know what to say to you, friend. Thank you.', head: 'POLICE ROBBED BY POLICE', sub: 'Officers asked to check if they are officers',
  },
  airport: {
    hm: 11, place: '', title: 'Final Boarding', say: 'The money’s on a plane. The plane is leaving. So are you.', name: 'Skyport Cargo', short: 'the airport', pay: 2000000, news: 'airport',
    text: 'Two million dollars, flying out tonight in boxes that say shoes. If we miss it on the ground, we catch it on the runway.', prize: { id: 'jet', name: 'The Runway GT', text: 'Somebody put part of a plane in a car. It’s very fast.' },
    setups: [
      { id: 'uniform', type: 'shift', must: 1, name: 'Work a shift', text: 'The easiest way to get a vest is to get the job. Eight suitcases in 32 seconds, and they’ll give you one.', perk: 'You look like you work there.' },
      { id: 'list', type: 'spy', name: 'Read the labels', text: 'They’ve got crates standing outside. Find the spot across the street, zoom in, and read what’s on them.', perk: 'You know which crates to open.' },
      { id: 'ride', type: 'valet', must: 1, name: 'Be the valet', text: 'Park cars at the hotel. Sooner or later somebody hands you the keys to a white Stiletto. That one you don’t park.', perk: 'Fast enough to catch a plane.', car: 'sport', col: '#f0f0ea' },
      { id: 'lines', type: 'signal', name: 'Find their radio', text: 'The tower’s got two transmitters hidden around there. They beep. Follow the beeping and smash them.', perk: 'Cops take 30 seconds longer.' }],
    pitch: [['Gerald', 'Every month a plane leaves Skyport with two million dollars on it. The boxes say shoes. Nobody ships that many shoes.'], ['Gerald', 'You go in with the bags. You find the right crates, and you’re gone before they load them.'], ['Gerald', 'And if they load them early... well. There’s a ramp at the back of the plane. And you’ve got a very fast car.']],
    ready: 'Wheels up tonight. Come see me. And use the bathroom first, it’s a long one.', banter: [['Gerald', 'Orange vest, bored face. You’re invisible.'], ['Driver', 'I’ve never driven into a plane before. I’ve thought about it a lot.'], ['Shooter', 'Do I get a window seat?'], ['Hacker', 'If it takes off with you on it, I can’t help you. Just so we’re clear.']],
    done: 'You drove a car into a plane. While it was moving. Then you jumped out of it! I need to sit down. Are you hurt? Sit down with me.', head: 'CAR BOARDS PLANE', sub: 'Airport reminds people to use the stairs',
  },
  bank: {
    hm: 12, place: 'First Meridian Bank', title: 'First Meridian', say: 'Some people look at that building and see a bank. You’ve been looking at it since the day you got out.', name: 'First Meridian Bank', short: 'First Meridian', pay: 4000000, heap: 1, cams: 3, box: 'Alarm box', cut: 'Cut the alarm', news: 'bank', get tino() { return tale().out; },
    get text() { return 'The big one. Everybody in this city has tried it. Nobody has walked out.' + (tale().out ? ' Tino’s coming with you.' : ''); }, prize: { id: 'gold1', name: 'Gold Redline', text: 'The fastest car in the city, painted gold. There’s only one.' },
    setups: [
      { id: 'case', type: 'tour', must: 1, name: 'Open an account', text: 'Mr. Pennington shows every new customer around. Stay close to him and he’ll walk you past everything we need to see.', perk: 'You’ll know where every camera is.' },
      { id: 'drill', type: 'sneak', must: 1, name: 'Borrow a vault drill', text: 'There’s a building site with one, and three guys with flashlights walking around it. Stay out of the light. Or buy one.', perk: 'Opens the vault. Slowly.', gear: 'drill' },
      { id: 'ride', type: 'paint', name: 'Paint a SWAT van', text: 'Steal any van and take it to a guy I know. Five thousand dollars later it’s a SWAT van. From far away.', perk: 'Waits for you at the end of the tunnel. Fewer cops follow you.' },
      { id: 'power', type: 'blast', name: 'Turn off downtown', text: 'Three transformers. Put a charge on each one, get far away, and press the button. Every traffic light goes with it.', perk: 'Cops take 30 seconds longer.' }],
    get pitch() { return [['Gerald', tale().out ? 'So. You made it to the top floor. And Tino’s out, eating burgers like it’s his job. You could stop right here.' : 'So. You made it to the top floor. And Tino’s still in there, wherever there is. I haven’t forgotten either.'], ['Gerald', 'Or you could look out that window. First Meridian. You can see it from your bed. I know you’ve been looking at it.'], ['Gerald', 'Everybody goes in fine. Nobody gets out, because there’s one front door and a hundred cops. Good thing there’s a storm drain under the vault.'], tale().out ? ['Tino', 'I’m not sitting this one out. I owe you.'] : ['Gerald', 'Word is, one of Redline’s twelve numbers is sitting in that vault too. So this one’s for you. And then you go get him.']]; },
    ready: 'I never thought I’d say this. We’re ready for First Meridian. Come see me.', banter: [['Tino', 'You know what I missed in there? This. Not the robbing. The company.'], ['Safecracker', 'The drill jams. They all jam. When it does, fix it fast.'], ['Shooter', 'They’ll come in through the front. All of them.'], ['Gerald', 'Fill every bag. We only get to do this one time. Well. Every so often.']],
    done: 'That’s it. That’s the one people write songs about. You came out of prison with forty bucks. Look at you now.', head: 'FIRST MERIDIAN FALLS', sub: 'Bank says it was closed anyway',
  },
};
const GO_AGAIN = [['Gerald', 'They put it all back like nothing happened. New locks, same people. You want to go again?']];
const PRIZES = Object.entries(JOBS).map(([id, q]) => ({ ...q.prize, job: id })), wonPrize = id => { const q = PRIZES.find(z => z.id === id); return !!q && !!didOf(q.job).p; };
const scoreNow = () => Object.keys(JOBS).filter(id => JOBS[id].hm <= st.hm).pop(), setupsOf = id => JOBS[id].setups; // the one everybody's waiting for
const HELP = { Driver: 'Drives the getaway. Rides are faster and the truck shows up sooner. A second one brings a tougher van.', Shooter: 'Covers you and draws fire. Two of them draw more.', Hacker: 'Cameras start off, and cops take longer. A second one buys even more time.', Safecracker: 'Opens vaults and fixes drills quicker than you can. Two are faster than one.' };
