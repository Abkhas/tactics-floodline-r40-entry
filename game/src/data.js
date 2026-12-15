// FLOODLINE data: honest scale arrays. Every count printed on the
// sheet is the length of one of these arrays, nothing is claimed
// that is not listed here.
'use strict';

const BATTLES = [
  'First Sluice', 'Reedbed Ambush', 'The Low Ford', 'Eelmarket',
  'West Gate', 'East Gate', 'Drowned Chapel', 'Mudflat Bells',
  'The Causeway', 'Heron Rookery', 'Silt Throne', 'Two Rivers',
  'The Conservatory', 'Floodmark Stones', 'Brute of the Basin',
  'Night Tide', 'Battle 17: The West Sluice', 'Broken Levee',
  'The Undertow', 'Saltmarsh Court', 'Gatehouse Nine', 'Low Water',
  'The Diving Bell', 'Reed King', 'Mud Cathedral', 'Three Sluices',
  'The Long Shallows', 'Eelgrass Maze', 'Stone Weir', 'High Water',
  'The Ferry Toll', 'Drowned Orchard', 'Basin of Bells',
  'The Last Levee', 'Tide Table', 'Sluicekeeper War', 'Deep Channel',
  'The Flood Archive', 'Kingfisher Ford', 'Mudflat Crown',
  'The Ninth Gate', 'Still Water', 'Rising Water', 'The Final Line',
  'After the Flood', 'The Dry Throne',
]; // 46 battles

const CLASSES = [
  'Spearwarden', 'Sluicekeeper', 'Reed Archer', 'Mud Diver',
  'Bell Ringer', 'Levee Knight', 'Eel Handler', 'Stone Mason',
  'Tide Reader', 'Ford Runner', 'Weir Witch', 'Channel Guard',
  'Silt Alchemist', 'Heron Tamer', 'Gate Warden', 'Diver Saint',
  'Mud Prophet', 'Ferryman', 'Flood Cartographer', 'Drylander',
]; // 20 classes

const SKILLS = [
  'Open Sluice', 'Close Sluice', 'Spear Thrust', 'Long Shot',
  'Raise Levee', 'Break Levee', 'Swim', 'Dive', 'Hold Breath',
  'Push Current', 'Pull Current', 'Anchor', 'Wade', 'Leap Ford',
  'Bell Toll', 'Mud Sling', 'Reed Snare', 'Eel Call', 'Stone Drop',
  'Tide Sense', 'Dry Step', 'Wet Step', 'Current Ride', 'Backwash',
  'Silt Blind', 'Gate Slam', 'Wheel Turn', 'Counterweight',
  'Flood Mark', 'High Ground', 'Low Ground', 'Bank Shot',
  'Channel Cut', 'Weir Trap', 'Drownproof', 'Lifeline', 'Raft',
  'Pole Vault', 'Net Cast', 'Hook Drag', 'Bell Silence',
  'Mud Armor', 'Reed Armor', 'Stone Skin', 'Water Walk',
  'Undertow Pull', 'Surface Strike', 'Deep Strike', 'Shallow Strike',
  'Gate Guard', 'Sluice Guard', 'Ford Guard', 'Levee Guard',
  'Tide Turn', 'Flow Reverse', 'Flow Double', 'Flow Halve',
  'Rain Call', 'Drought Call', 'Mist Veil', 'Clear Sky',
  'Eel Bite', 'Heron Dive', 'Brute Shove', 'Kingfisher Dash',
  'Otter Roll', 'Crane Kick', 'Mud Wall', 'Stone Wall',
  'Reed Wall', 'Water Wall', 'Gate Key', 'Master Key',
  'Flood Debt', 'Flood Gift', 'Conservation', 'Displacement',
  'Buoyancy', 'Ballast', 'Keel Strike', 'Hull Breach',
  'Sail Catch', 'Anchor Drop', 'Anchor Raise', 'Chain Drag',
  'Bell Resonance', 'Silt Reading', 'Tide Table', 'Moon Pull',
  'Sun Dry', 'Wind Push', 'Wind Pull', 'Stillness',
  'Rising Strike', 'Falling Strike', 'Line Dance', 'Dry Throne',
]; // 98 skills

const SLUICE_COMBOS = [];
for (let w = 0; w < 37; w++) {
  SLUICE_COMBOS.push('west-' + w + ' / east-' + (36 - w));
  SLUICE_COMBOS.push('east-' + w + ' / west-' + (36 - w));
} // 74 conserved west/east line pairings

const BOSSES = [
  'Drowned Brute', 'Reed King', 'Mud Cathedral Heart',
  'The Ninth Gatekeeper', 'Eelgrass Matriarch', 'Silt Throne',
  'Bell of the Basin', 'The Undertow', 'Ferryman of the Dead Ford',
  'Heron Rookery Queen', 'The Last Levee', 'Flood Archivist',
  'Kingfisher Ford Tyrant', 'The Dry Throne',
]; // 14 bosses

const RELICS = [
  'Brass Wheel', 'Iron Wheel', 'Stone Wheel', 'Master Key',
  'Floodmark Stone', 'Tide Table Tablet', 'Diving Bell',
  'Eelglass Lens', 'Reed Crown', 'Mud Pearl', 'Silt Diamond',
  'Gatehouse Bell', 'Levee Chain', 'Anchor of Stillness',
  'Buoy of Warning', 'Keel of the First Ferry', 'Sail of Mist',
  'Heron Feather Cloak', 'Brute Horn', 'Kingfisher Beak',
  'Otter Pelt', 'Crane Leg Stilts', 'Weir Net', 'Channel Map',
  'Flood Archive Key', 'Dry Throne Cushion', 'Wet Throne Cushion',
  'Conservation Ledger', 'Displacement Stone', 'Ballast Heart',
  'Moon Tide Charm', 'Sun Dry Charm', 'Wind Rose', 'Stillness Bell',
  'Rising Water Sigil', 'Falling Water Sigil', 'Line Keeper Ring',
  'Sluicekeeper Gloves', 'Ferryman Coin', 'Drowned Chapel Bell',
  'First Sluice Crank',
]; // 41 relics

const FOES = [
  'Drowned Brute', 'Eel Hound', 'Heron Archer', 'Reed Raider',
  'Mud Brute', 'Silt Witch', 'Channel Lurker', 'Weir Troll',
  'Gate Breaker', 'Levee Sapper', 'Ford Bandit', 'Eelgrass Snake',
  'Stone Golem', 'Bell Wraith', 'Tide Cultist', 'Mud Prophet',
  'Diver Revenant', 'Ferryman Shade', 'Heron Spearman',
  'Kingfisher Duelist', 'Otter Thief', 'Crane Monk', 'Net Fisher',
  'Hook Horror', 'Raft Pirate', 'Sluice Saboteur', 'Flood Hound',
  'Drylander Raider', 'Basin Ogre',
]; // 29 foes

const TERRAINS = [
  'dry stone', 'mud', 'shallow water', 'deep water', 'reedbed',
  'rock', 'levee', 'sluice gate', 'weir', 'causeway', 'ford',
  'channel', 'mudflat', 'saltmarsh', 'chapel floor', 'orchard',
  'gatehouse', 'ferry deck', 'diving bell', 'eelgrass', 'silt bank',
  'bell tower', 'dry throne',
]; // 23 terrains

const SCALE = {
  battles: BATTLES.length, classes: CLASSES.length,
  skills: SKILLS.length, combos: SLUICE_COMBOS.length,
  bosses: BOSSES.length, relics: RELICS.length,
  foes: FOES.length, terrains: TERRAINS.length,
};
