'use client';

import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import {
  Zap,
  Globe,
  Brain,
  Search,
  Sparkles,
  Send,
  Compass,
  Info,
  Weight,
  Flame,
  Rocket,
  Gauge,
  Activity,
  ChevronRight,
  Database,
  Wifi,
  Play,
  Pause,
  RotateCcw,
  Sliders,
  Scale,
  Moon,
  Eye,
  ShieldCheck,
  ExternalLink,
  Clock,
  Award,
  HelpCircle,
  RefreshCw,
  Layers,
  CircleDot,
  Radio,
  Star,
  ChevronLeft,
  BookOpen
} from 'lucide-react';

// ===================================================================
// DATA ARCHITECTURE: ACCESSIBLE ASTRONOMY
// ===================================================================

interface Planet {
  id: string;
  name: string;
  symbol: string;
  tagline: string;
  type: string;
  color: string;
  glowColor: string;
  sizePx: number;
  distancePx: number;
  orbitDuration: number; // base seconds
  distanceFromSun: string;
  diameter: string;
  mass: string;
  dayLength: string;
  yearLength: string;
  moons: string;
  avgTemp: string;
  atmosphere: string;
  about: string;
  didYouKnow: string;
}

const PLANETS_DATA: Record<string, Planet> = {
  sun: {
    id: 'sun',
    name: 'The Sun',
    symbol: '☀️',
    tagline: 'The Anchor of Our Solar System',
    type: 'Yellow Dwarf Star',
    color: 'bg-amber-400',
    glowColor: 'shadow-[0_0_80px_rgba(251,191,36,1)]',
    sizePx: 56,
    distancePx: 0,
    orbitDuration: 0,
    distanceFromSun: '0 km (Center)',
    diameter: '1,392,700 km',
    mass: '333,000 Earths',
    dayLength: '27 Earth days (at equator)',
    yearLength: '230 million Earth years (around Galaxy)',
    moons: '8',
    avgTemp: '5,500°C Surface / 15,000,000°C Core',
    atmosphere: 'Hydrogen & Helium plasma',
    about: 'The Sun is a giant ball of glowing hot gas. Its enormous gravity holds the entire Solar System together, keeping everything from the largest planets to tiny specks of space debris in steady orbit.',
    didYouKnow: 'The Sun contains 99.86% of all the mass in the entire Solar System. About 1.3 million Earths could fit inside it!'
  },
  mercury: {
    id: 'mercury',
    name: 'Mercury',
    symbol: '☿',
    tagline: 'The Swift Rocky Planet',
    type: 'Terrestrial Planet',
    color: 'bg-zinc-400',
    glowColor: 'shadow-[0_0_15px_rgba(161,161,170,0.8)]',
    sizePx: 12,
    distancePx: 48,
    orbitDuration: 12,
    distanceFromSun: '57.9 million km',
    diameter: '4,879 km',
    mass: '0.055 Earths',
    dayLength: '59 Earth days',
    yearLength: '88 Earth days',
    moons: '0',
    avgTemp: '-180°C to 430°C',
    atmosphere: 'Ultra-thin exosphere (Oxygen, Sodium)',
    about: 'Mercury is the smallest planet in our solar system and the closest to the Sun. Because it has almost no atmosphere to trap heat, it suffers extreme temperature swings—scorching hot during the day and freezing cold at night.',
    didYouKnow: 'Even though Mercury is closest to the Sun, Venus is actually hotter because Mercury lacks a heat-trapping atmosphere!'
  },
  venus: {
    id: 'venus',
    name: 'Venus',
    symbol: '♀',
    tagline: 'Earth’s Scorching Twin',
    type: 'Terrestrial Planet',
    color: 'bg-amber-200',
    glowColor: 'shadow-[0_0_18px_rgba(253,230,138,0.8)]',
    sizePx: 16,
    distancePx: 75,
    orbitDuration: 18,
    distanceFromSun: '108.2 million km',
    diameter: '12,104 km',
    mass: '0.815 Earths',
    dayLength: '243 Earth days',
    yearLength: '225 Earth days',
    moons: '0',
    avgTemp: '465°C',
    atmosphere: 'Thick Carbon Dioxide & Sulfuric Acid clouds',
    about: 'Venus is wrapped in a thick, toxic atmosphere that traps heat in a runaway greenhouse effect. It is the hottest planet in our solar system—hot enough to melt lead!',
    didYouKnow: 'Venus spins backwards compared to most other planets, and its day is actually longer than its year!'
  },
  earth: {
    id: 'earth',
    name: 'Earth',
    symbol: '🌍',
    tagline: 'Our Vibrant Home',
    type: 'Terrestrial Planet',
    color: 'bg-blue-400',
    glowColor: 'shadow-[0_0_20px_rgba(96,165,250,0.9)]',
    sizePx: 18,
    distancePx: 105,
    orbitDuration: 24,
    distanceFromSun: '149.6 million km (1 AU)',
    diameter: '12,742 km',
    mass: '1.0 Earth (5.97 × 10²⁴ kg)',
    dayLength: '24 hours',
    yearLength: '365.25 days',
    moons: '1 (The Moon)',
    avgTemp: '15°C',
    atmosphere: '78% Nitrogen, 21% Oxygen',
    about: 'Earth is our home planet and the only world known so far to harbor life. With vibrant oceans covering 71% of its surface and a protective atmosphere, Earth is a cosmic oasis.',
    didYouKnow: 'Earth is the only planet in our Solar System not named after a Greek or Roman god or goddess.'
  },
  mars: {
    id: 'mars',
    name: 'Mars',
    symbol: '♂',
    tagline: 'The Red Frontier',
    type: 'Terrestrial Planet',
    color: 'bg-red-500',
    glowColor: 'shadow-[0_0_18px_rgba(239,68,68,0.8)]',
    sizePx: 14,
    distancePx: 135,
    orbitDuration: 32,
    distanceFromSun: '227.9 million km',
    diameter: '6,779 km',
    mass: '0.107 Earths',
    dayLength: '24.6 hours',
    yearLength: '687 Earth days',
    moons: '2 (Phobos & Deimos)',
    avgTemp: '-63°C',
    atmosphere: 'Thin Carbon Dioxide',
    about: 'Mars is a dusty, cold, desert world with a very thin atmosphere. Its rusty red color comes from iron oxide (rust) in the soil. Humans have sent dozens of robotic rovers to explore its surface!',
    didYouKnow: 'Mars hosts Olympus Mons, the largest volcano in the Solar System. It is three times taller than Mount Everest!'
  },
  jupiter: {
    id: 'jupiter',
    name: 'Jupiter',
    symbol: '♃',
    tagline: 'King of the Planets',
    type: 'Gas Giant',
    color: 'bg-orange-300',
    glowColor: 'shadow-[0_0_26px_rgba(253,186,116,0.8)]',
    sizePx: 32,
    distancePx: 175,
    orbitDuration: 45,
    distanceFromSun: '778.5 million km',
    diameter: '139,820 km',
    mass: '318 Earths',
    dayLength: '9.9 hours',
    yearLength: '12 Earth years',
    moons: '115 confirmed',
    avgTemp: '-110°C',
    atmosphere: 'Hydrogen & Helium',
    about: 'Jupiter is by far the largest planet in our solar system. It is a giant ball of gas with swirling storm clouds, including the Great Red Spot—a storm larger than Earth that has raged for centuries.',
    didYouKnow: 'Jupiter acts like a cosmic shield for Earth! Its massive gravity pulls in or deflects many hazardous comets and asteroids.'
  },
  saturn: {
    id: 'saturn',
    name: 'Saturn',
    symbol: '♄',
    tagline: 'Jewel of the Solar System',
    type: 'Gas Giant',
    color: 'bg-yellow-200',
    glowColor: 'shadow-[0_0_24px_rgba(254,240,138,0.8)]',
    sizePx: 28,
    distancePx: 215,
    orbitDuration: 60,
    distanceFromSun: '1.4 billion km',
    diameter: '116,460 km',
    mass: '95 Earths',
    dayLength: '10.7 hours',
    yearLength: '29.5 Earth years',
    moons: '293 confirmed',
    avgTemp: '-140°C',
    atmosphere: 'Hydrogen & Helium',
    about: 'Saturn is famous for its breathtaking ring system made of billions of chunks of ice and rock. Though giant in size, Saturn is mostly light gas.',
    didYouKnow: 'Saturn is the only planet in our solar system that has a density lower than water. If you had a bathtub big enough, Saturn would float!'
  },
  uranus: {
    id: 'uranus',
    name: 'Uranus',
    symbol: '♅',
    tagline: 'The Sideways Ice Giant',
    type: 'Ice Giant',
    color: 'bg-cyan-300',
    glowColor: 'shadow-[0_0_20px_rgba(103,232,249,0.8)]',
    sizePx: 22,
    distancePx: 255,
    orbitDuration: 75,
    distanceFromSun: '2.9 billion km',
    diameter: '50,724 km',
    mass: '14.5 Earths',
    dayLength: '17.2 hours',
    yearLength: '84 Earth years',
    moons: '29 confirmed',
    avgTemp: '-195°C',
    atmosphere: 'Hydrogen, Helium, Methane',
    about: 'Uranus is an icy world with a pale cyan glow caused by methane gas in its atmosphere. Unlike any other planet, Uranus orbits tilted almost entirely on its side.',
    didYouKnow: 'Because Uranus orbits on its side, each of its poles gets 42 years of continuous sunlight followed by 42 years of total darkness!'
  },
  neptune: {
    id: 'neptune',
    name: 'Neptune',
    symbol: '♆',
    tagline: 'The Supersonic Wind World',
    type: 'Ice Giant',
    color: 'bg-blue-600',
    glowColor: 'shadow-[0_0_20px_rgba(37,99,235,0.9)]',
    sizePx: 21,
    distancePx: 295,
    orbitDuration: 90,
    distanceFromSun: '4.5 billion km',
    diameter: '49,244 km',
    mass: '17 Earths',
    dayLength: '16 hours',
    yearLength: '165 Earth years',
    moons: '16 confirmed',
    avgTemp: '-200°C',
    atmosphere: 'Hydrogen, Helium, Methane',
    about: 'Neptune is dark, cold, and whipped by supersonic winds. It is the most distant major planet in our solar system and takes over a century and a half to orbit the Sun just once.',
    didYouKnow: 'Winds on Neptune can reach speeds of over 2,100 km/h—faster than the speed of sound on Earth!'
  }
};

const COSMIC_FACTS = [
  "Jupiter is so massive that its mass is greater than the combined mass of all the other planets in the Solar System.",
  "One day on Venus is longer than a whole year on Venus!",
  "Neutron stars are so dense that a single teaspoon of neutron star material would weigh about 6 billion tons on Earth.",
  "Footprints left on the Moon by Apollo astronauts will stay there for millions of years because there is no wind or water to erode them.",
  "There are more stars in the universe than individual grains of sand on all the beaches on planet Earth.",
  "Sunlight takes approximately 8 minutes and 20 seconds to travel 150 million kilometers to reach Earth.",
  "Saturn's rings are mostly made of pure water ice, ranging from tiny specks to house-sized boulders.",
  "The Milky Way galaxy is on a collision course with the Andromeda galaxy, but don't panic—it won't happen for 4.5 billion years!"
];

const COSMIC_SCALE_STEPS = [
  { level: 'Human', scale: '1.7 meters', desc: 'You are here. The starting point for understanding cosmic dimensions.', visual: '🧍' },
  { level: 'Earth', scale: '12,742 kilometers', desc: 'Our home planet. Over 8 billion people live on this blue marble.', visual: '🌍' },
  { level: 'Moon Orbit', scale: '384,400 kilometers', desc: 'All planets in the Solar System could fit side-by-side between Earth and the Moon.', visual: '🌙' },
  { level: 'Solar System', scale: '9 billion kilometers', desc: 'The Sun and its 8 orbiting planets stretching out to Neptune and the Kuiper Belt.', visual: '☀️' },
  { level: 'Milky Way Galaxy', scale: '100,000 light-years', desc: 'A swirling spiral galaxy containing over 100 to 400 billion stars.', visual: '🌌' },
  { level: 'Observable Universe', scale: '93 billion light-years', desc: 'Contains over 2 trillion galaxies stretching as far as light has traveled since the Big Bang.', visual: '✨' }
];

const SPACE_OBJECTS = [
  { id: 'andromeda', name: 'Andromeda Galaxy', type: 'Spiral Galaxy', distance: '2.5 million light-years', desc: 'The nearest major galaxy to the Milky Way, home to roughly one trillion stars.', why: 'We are watching a future cosmic merger in progress; Andromeda and the Milky Way will meet in about 4.5 billion years.', source: 'NASA / ESA / Hubble Space Telescope', sourceUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Andromeda%20Galaxy.jpg', imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Andromeda%20Galaxy.jpg', visual: 'from-cyan-500/60 via-indigo-700/30 to-transparent' },
  { id: 'orion-nebula', name: 'Orion Nebula', type: 'Stellar Nursery', distance: '1,344 light-years', desc: 'A luminous cloud of gas and dust where thousands of stars are being born.', why: 'Its sculpted clouds reveal stellar birth in real time and are visible to the unaided eye.', source: 'NASA / ESA / STScI (Hubble Mosaic)', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f3/Orion_Nebula_-_Hubble_2006_mosaic_18000.jpg', visual: 'from-fuchsia-500/60 via-violet-700/30 to-transparent' },
  { id: 'crab-nebula', name: 'Crab Nebula', type: 'Supernova Remnant', distance: '6,500 light-years', desc: 'The expanding remains of a star recorded by Chinese astronomers in 1054 CE.', why: 'At its heart spins a neutron star 30 times per second, powering a living cosmic lighthouse.', source: 'NASA / ESA / J. Hester & A. Loll (ASU)', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/00/Crab_Nebula.jpg', visual: 'from-rose-500/60 via-orange-700/30 to-transparent' },
  { id: 'pillars-of-creation', name: 'Pillars of Creation', type: 'Interstellar Gas Pillars', distance: '6,500 light-years', desc: 'Towering columns of hydrogen and dust inside the Eagle Nebula.', why: 'New stars are forming inside these vast structures, making the image a portrait of creation.', source: 'NASA / ESA / CSA / STScI (JWST NIRCam)', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f1/Pillars_of_Creation_%28NIRCam_Image%29.jpg', visual: 'from-amber-500/60 via-indigo-900/30 to-transparent' },
  { id: 'sirius', name: 'Sirius', type: 'Binary Star System', distance: '8.6 light-years', desc: 'The brightest star in Earth’s night sky, paired with a tiny white dwarf.', why: 'Its companion was once a massive star and is now a city-sized stellar ember.', source: 'NASA / ESA / H. Bond (STScI) & M. Barstow', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f3/Sirius_A_and_B_Hubble_photo.jpg', visual: 'from-white via-cyan-400/30 to-transparent' },
  { id: 'betelgeuse', name: 'Betelgeuse', type: 'Red Supergiant', distance: '642 light-years', desc: 'A dying star in Orion hundreds of times wider than the Sun.', why: 'Its eventual supernova will briefly shine brighter than the full Moon.', source: 'ESO / ALMA / E. O’Gorman / P. Kervella', imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Betelgeuse.jpg', visual: 'from-red-500/70 via-orange-700/30 to-transparent' },
  { id: 'polaris', name: 'Polaris', type: 'Cepheid Variable', distance: '433 light-years', desc: 'The North Star, aligned almost directly with Earth’s rotational axis.', why: 'Its steady position has guided travelers for centuries while its brightness pulses predictably.', source: 'NASA / ESA / N. Evans (Harvard-Smithsonian CfA)', imageUrl: 'https://commons.wikimedia.org/wiki/Special:FilePath/Polaris%20system.jpg', visual: 'from-blue-300/70 via-indigo-500/30 to-transparent' },
  { id: 'black-holes', name: 'Black Holes', type: 'Relativistic Object', distance: '26,000 light-years to Sgr A*', desc: 'Regions where spacetime curves so intensely that even light cannot escape.', why: 'They turn gravity into a natural laboratory for testing the edges of physics.', source: 'NASA Goddard Space Flight Center / Jeremy Schnittman', sourceUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/02/Black_hole%27s_accretion_disk.jpg', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/02/Black_hole%27s_accretion_disk.jpg', visual: 'from-violet-500/70 via-black to-transparent' }
];

const SPACE_MISSIONS = [
  { id: 'apollo-11', number: '01', name: 'Apollo 11', era: '1969', agency: 'NASA', goal: 'First Human Moon Landing', status: 'Historical Landmark', achievement: 'Armstrong and Aldrin became the first humans on another world, while Collins orbited above. The crew returned lunar samples and proved a historic goal achievable.', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/9/98/Aldrin_Apollo_11_original.jpg', source: 'NASA / Apollo 11 Crew', why: 'Apollo 11 transformed the Moon from a distant object into a place humans had visited, while its samples reshaped lunar science.' },
  { id: 'voyager-1', number: '02', name: 'Voyager 1', era: '1977 — Present', agency: 'NASA', goal: 'Outer Planets & Interstellar Space', status: 'Active Interstellar', achievement: 'After revealing Jupiter and Saturn in extraordinary detail, Voyager 1 crossed into interstellar space and still sends a whisper of data home.', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d1/Voyager_1_entering_interstellar_space_%28artist_impression%29.jpg', source: 'NASA / JPL-Caltech', why: 'Voyager expanded humanity’s map beyond the planets and carries the Golden Record toward the stars.' },
  { id: 'jwst', number: '03', name: 'James Webb Space Telescope', era: '2021 — Present', agency: 'NASA / ESA / CSA', goal: 'Infrared Deep-Space Astronomy', status: 'Active Deep Space', achievement: 'JWST sees through cosmic dust and studies the first galaxies, exoplanet atmospheres, star formation, and the chemistry of distant worlds.', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/02/Carina_Nebula_%28NIRCam_Image%29.jpg', source: 'NASA / ESA / CSA / STScI', why: 'JWST lets us study the earliest galaxies and the atmospheres of worlds orbiting other stars.' },
  { id: 'mars-exploration', number: '04', name: 'Mars Exploration', era: '1997 — Present', agency: 'NASA & International Partners', goal: 'Search for Ancient Habitability', status: 'Active Surface Exploration', achievement: 'Curiosity investigates Gale Crater while Perseverance caches Jezero rocks for a future sample return, uncovering evidence of ancient Martian water.', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d8/NASA_Mars_Roving_Lab_Perseverance_Rover.jpg', source: 'NASA / JPL-Caltech / MSSS', why: 'Mars exploration tests whether life could have existed beyond Earth and prepares the path for human exploration.' }
];

const QUIZ_QUESTIONS = [
  {
    q: 'Which planet is the hottest planet in our Solar System?',
    options: ['Mercury', 'Venus', 'Mars', 'Jupiter'],
    correct: 1,
    explanation: 'Venus is the hottest planet (465°C) because its thick atmosphere of Carbon Dioxide traps heat in a runaway greenhouse effect!'
  },
  {
    q: 'What causes Earth to have summer and winter seasons?',
    options: ['Distance from the Sun', 'Earth’s tilted axis', 'Solar flares', 'The Moon’s gravity'],
    correct: 1,
    explanation: 'Earth’s 23.5-degree axial tilt causes different hemispheres to lean toward or away from the Sun as it orbits!'
  },
  {
    q: 'What is a light-year?',
    options: ['A unit of time', 'A unit of speed', 'The distance light travels in one year', 'The age of a star'],
    correct: 2,
    explanation: 'A light-year is a measure of DISTANCE, equal to about 9.46 trillion kilometers!'
  },
  {
    q: 'Which planet has the largest ring system?',
    options: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'],
    correct: 1,
    explanation: 'Saturn has the most magnificent, visible ring system, composed billions of ice and rock fragments!'
  }
];

interface CosmicTrack {
  id: string;
  name: string;
  source: string;
  distance: string;
  description: string;
  captured: string;
  hearing: string;
  accent: string;
}

const MOON_PHASES = [
  { id: 'new-moon', name: 'New Moon', illumination: '0%', lunarAge: 'Day 0.0 of 29.5', age: 0, status: 'New Cycle Begins', meaning: 'The Moon is between Earth and the Sun; its sunlit side faces away from Earth.', photoVisualDescription: 'The photograph displays a completely dark circular silhouette set against deep space. Because the lit side faces entirely away from Earth, no direct sunlight is visible, though a soft, subtle rim outline from faint earthshine defines the lunar disc against the background.', observingTime: 'Not visible (rises and sets with the Sun)', surfaceFeature: 'Faint Earthshine halo outlining the dark disc.', source: 'NASA / Solar Dynamics Observatory', imageUrl: 'https://images.unsplash.com/photo-1532693322450-2cb5c511067d?auto=format&fit=crop&w=800&q=80', direction: 'dark', icon: '🌑', emoji: '🌑' },
  { id: 'waxing-crescent', name: 'Waxing Crescent', illumination: '12%', lunarAge: 'Day 3.7 of 29.5', age: 3.7, status: 'Waxing (Growing)', meaning: 'A silver sliver appears on the right edge as the Moon moves east from the Sun.', photoVisualDescription: 'The image highlights a razor-thin, brilliant silver crescent along the right-hand edge of the Moon. The terminator forms a smooth concave arc curving toward the left, while Mare Crisium catches early sunlight near the eastern limb.', observingTime: 'Just after sunset low in the western horizon', surfaceFeature: 'Mare Crisium (Sea of Crises) catching early sunlight.', source: 'NASA / Astronomical Observatory', imageUrl: 'https://images.unsplash.com/photo-1532767153582-b1a0e5145009?auto=format&fit=crop&w=800&q=80', direction: 'waxing', icon: '🌒', emoji: '🌒' },
  { id: 'first-quarter', name: 'First Quarter', illumination: '50%', lunarAge: 'Day 7.4 of 29.5', age: 7.4, status: 'Waxing (Growing)', meaning: 'The right half of the visible lunar disk is illuminated.', photoVisualDescription: 'The photograph shows a striking half-Moon bisected cleanly down the center. The right half glows in direct sunlight, split from the dark left half by a sharp vertical terminator that reveals high-contrast crater shadows along Mare Tranquillitatis.', observingTime: 'Afternoon through midnight, high in the southern sky at sunset', surfaceFeature: 'Mare Tranquillitatis and Mare Serenitatis along the terminator.', source: 'NASA / LRO / Wikimedia Commons', imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80', direction: 'waxing', icon: '🌓', emoji: '🌓' },
  { id: 'waxing-gibbous', name: 'Waxing Gibbous', illumination: '85%', lunarAge: 'Day 11.1 of 29.5', age: 11.1, status: 'Waxing (Growing)', meaning: 'More than half of the Moon is illuminated and growing toward full.', photoVisualDescription: 'The photo presents a swollen shape where 85% of the right surface is lit. The shadow on the left edge forms a convex curve, while Copernicus Crater stands out near the light-shadow boundary.', observingTime: 'Late afternoon until early hours before sunrise', surfaceFeature: 'Copernicus Crater and Mare Imbrium (Sea of Rains).', source: 'NASA / Astronomical Observatory', imageUrl: 'https://images.unsplash.com/photo-1610056494052-6a4f83a8368c?auto=format&fit=crop&w=800&q=80', direction: 'waxing', icon: '🌔', emoji: '🌔' },
  { id: 'full-moon', name: 'Full Moon', illumination: '100%', lunarAge: 'Day 14.8 of 29.5', age: 14.8, status: 'Peak Illumination', meaning: 'Earth sits between the Sun and Moon, revealing the fully sunlit near side.', photoVisualDescription: 'A brilliant, fully illuminated circular disk faces Earth. Dark basaltic maria create the familiar pattern, contrasted by bright southern highlands where Tycho Crater sends white rays across the surface.', observingTime: 'Sunset to sunrise (all night long)', surfaceFeature: "Tycho Crater's extensive white ray system and all major maria.", source: 'NASA / LRO / Wikimedia Commons', imageUrl: 'https://images.unsplash.com/photo-1522030299830-16b8d3d049fe?auto=format&fit=crop&w=800&q=80', direction: 'full', icon: '🌕', emoji: '🌕' },
  { id: 'waning-gibbous', name: 'Waning Gibbous', illumination: '85%', lunarAge: 'Day 18.5 of 29.5', age: 18.5, status: 'Waning (Shrinking)', meaning: 'Sunlight begins retreating from the right edge after full Moon.', photoVisualDescription: 'The lit portion retreats toward the left side. Sunlight covers 85% of the western surface while a convex shadow edge creeps in along the right, revealing contrast across Oceanus Procellarum.', observingTime: 'Late evening through early morning after sunrise', surfaceFeature: 'Oceanus Procellarum (Ocean of Storms) on the lit western face.', source: 'NASA / Astronomical Observatory', imageUrl: 'https://images.unsplash.com/photo-1526725702345-bdda2b97ef73?auto=format&fit=crop&w=800&q=80', direction: 'waning', icon: '🌖', emoji: '🌖' },
  { id: 'third-quarter', name: 'Third Quarter', illumination: '50%', lunarAge: 'Day 22.1 of 29.5', age: 22.1, status: 'Waning (Shrinking)', meaning: 'The left half of the visible Moon remains illuminated.', photoVisualDescription: 'The photograph displays an exact half-Moon split down the middle: the left half is illuminated while the right half is in shadow, casting dramatic long shadows inside Kepler Crater.', observingTime: 'Midnight until late morning', surfaceFeature: 'Kepler Crater and Grimaldi Basin catching low-angle sunlight.', source: 'NASA / LRO / Wikimedia Commons', imageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80', direction: 'waning', icon: '🌗', emoji: '🌗' },
  { id: 'waning-crescent', name: 'Waning Crescent', illumination: '12%', lunarAge: 'Day 25.8 of 29.5', age: 25.8, status: 'Waning (Shrinking)', meaning: 'The last slender sliver fades on the left before new Moon.', photoVisualDescription: 'A delicate sliver of light forms along the left limb. The concave shadow border curves rightward, leaving almost the entire lunar sphere in shadow before dawn.', observingTime: 'Predawn hours low in the eastern sky right before sunrise', surfaceFeature: 'Gassendi Crater and western lunar maria rimmed in delicate sunlight.', source: 'NASA / Astronomical Observatory', imageUrl: 'https://images.unsplash.com/photo-1532767153582-b1a0e5145009?auto=format&fit=crop&w=800&q=80', direction: 'waning', icon: '🌘', emoji: '🌘' },
] as const;
  
  const COSMIC_TRACKS: CosmicTrack[] = [
  { id: 'sun', name: "The Sun's Solar Plasma Rumble", source: 'NASA / Solar Dynamics Observatory', distance: '149.6 million km', description: 'Acoustic pressure waves moving through the Sun’s atmosphere, translated into a low, rolling sonification.', captured: 'Scientists measured the Sun’s oscillations with instruments that see changes in its surface. Those frequencies were shifted into the human hearing range so we can experience the hidden motion.', hearing: 'A deep, warm rumble�����like distant thunder rolling through a cathedral of light.', accent: 'amber' },
  { id: 'perseus', name: 'The Perseus Black Hole Echo', source: 'Chandra X-ray Observatory', distance: '240 million light-years', description: 'Pressure waves rippling through the hot gas at the center of the Perseus galaxy cluster.', captured: 'Chandra data revealed ripples in X-ray-bright gas around the black hole. The original pressure wave sits 57 octaves below middle C—far below human hearing—so this sonification raises the measured pattern by 57 octaves while preserving its rhythm.', hearing: 'A vast, sub-bass drone that slowly blooms into a dark, resonant chord—the audible shape of a galaxy cluster breathing.', accent: 'fuchsia' },
  { id: 'saturn', name: "Saturn's Radio Emissions", source: 'NASA Cassini Mission', distance: '1.4 billion km', description: 'Radio waves generated by Saturn’s auroras and charged-particle environment.', captured: 'Cassini’s Radio and Plasma Wave Science instrument recorded radio energy around Saturn. Researchers compressed the recording into the audible range without changing its rhythm.', hearing: 'A shimmering alien chorus, like wind moving through a ring of glass.', accent: 'cyan' },
  { id: 'pulsar', name: 'Pulsar Star Heartbeat', source: 'NASA / Neutron Star Sonification', distance: '6,500 light-years', description: 'Regular electromagnetic pulses from a rapidly spinning neutron star.', captured: 'Radio telescopes detect pulses from a rotating neutron star with extraordinary precision. This reference sonification uses a roughly 1.5 Hz pulse train with a sharp onset and short ring, echoing the regular timing of a pulsar rather than pretending the radio signal is naturally audible.', hearing: 'A disciplined, needle-sharp heartbeat with a bright neutron-star ring and a faint afterglow between pulses.', accent: 'indigo' },
  { id: 'earth', name: 'Earth’s Magnetosphere Whistlers', source: 'NASA Van Allen Probes', distance: 'Up to 60,000 km above Earth', description: 'Plasma waves interacting with Earth’s magnetic field and trapped radiation belts.', captured: 'Van Allen Probes measured whistler-mode plasma waves in Earth’s radiation belts. These electromagnetic waves are shifted into the audible range; the reference mean is about 1.4 kHz, with a descending chirp that mirrors a real whistler waveform.', hearing: 'A clean falling whistle around the 1.4 kHz region, followed by filtered radio hiss—the signature of particles sliding through Earth’s magnetic field.', accent: 'blue' },
  { id: 'jupiter', name: "Jupiter's Jovian Auroral Waves", source: 'NASA Juno Mission', distance: '778.5 million km', description: 'Plasma radio waves recorded while Juno flew through Jupiter’s powerful auroral environment.', captured: 'Juno’s Waves instrument sampled radio and plasma waves around the giant planet. Scientists shifted those frequencies down into the range of human hearing.', hearing: 'A crackling, electric storm—like a huge radio tuning itself inside the Solar System.', accent: 'violet' },
];

// ===================================================================
// MAIN ASTRANOVA COMPONENT
// ===================================================================

const MOON_PHASE_DESCRIPTIONS: Record<string, string> = {
  'New Moon': 'The Moon sits directly between Earth and the Sun. Its illuminated side points completely away from Earth, making it invisible.',
  'Waxing Crescent': 'A slender crescent of light appears on the right edge as the Moon travels eastward from the Sun. Light is growing daily.',
  'First Quarter': 'Exactly half of the Moon is lit by direct sunlight. It rises around noon and reaches its highest point near sunset.',
  'Waxing Gibbous': 'More than half of the visible disk is lit and continues to swell. It dominates the evening sky for most of the night.',
  'Full Moon': 'The Moon is 180° opposite the Sun, showing its entire visible surface illuminated. It rises right at sunset and sets at sunrise.',
  'Waning Gibbous': "The visible light begins shrinking ('waning'). The Moon rises later each night with a slight shadow appearing on the right edge.",
  'Third Quarter': 'The opposite half from First Quarter is illuminated. It reaches its peak around midnight and stays visible in the morning sky.',
  'Waning Crescent': 'The final thin crescent curves across the morning sky just before dawn before resetting back into total darkness.',
};

function getMoonLitPath(progressPercent: number) {
  const phase = progressPercent / 100;
  if (phase <= 0.25) { const rx = Math.max(0.001, 1 - 4 * phase); return `M 0 -1 A 1 1 0 0 1 0 1 A ${rx} 1 0 0 0 0 -1`; }
  if (phase <= 0.5) { const rx = Math.max(0.001, 4 * phase - 1); return `M 0 -1 A 1 1 0 0 1 0 1 A ${rx} 1 0 0 1 0 -1`; }
  if (phase <= 0.75) { const rx = Math.max(0.001, 3 - 4 * phase); return `M 0 -1 A ${rx} 1 0 0 1 0 1 A 1 1 0 0 1 0 -1`; }
  const rx = Math.max(0.001, 4 * phase - 3); return `M 0 -1 A ${rx} 1 0 0 0 0 1 A 1 1 0 0 1 0 -1`;
}

export default function AstraNovaApp() {
  const [activeTab, setActiveTab] = useState<
    'home' | 'solar' | 'ai' | 'blackhole' | 'scale' | 'moon' | 'objects' | 'missions' | 'calculators' | 'quiz' | 'novus'
  >('home');

  // Solar System State
  const [selectedPlanet, setSelectedPlanet] = useState<Planet>(PLANETS_DATA.earth);
  const [orbitSpeed, setOrbitSpeed] = useState<number>(1);
  const [isOrbitPaused, setIsOrbitPaused] = useState<boolean>(false);

  // Black Hole Simulator State
  const [bhMass, setBhMass] = useState<number>(10); // Stellar masses
  const [bhSpin, setBhSpin] = useState<number>(50); // % spin

  // Moon Explorer State
  const [moonPhaseIdx, setMoonPhaseIdx] = useState<number>(0);
  const [moonAge, setMoonAge] = useState(14.76);
  const [moonPlaying, setMoonPlaying] = useState(false);
  const [moonSpeed, setMoonSpeed] = useState(1);
  const [southernHemisphere, setSouthernHemisphere] = useState(false);
  const moonCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const moonAnimationRef = useRef<number | null>(null);
  const [selectedSpaceObject, setSelectedSpaceObject] = useState<(typeof SPACE_OBJECTS)[number] | null>(null);
  const [selectedMission, setSelectedMission] = useState<(typeof SPACE_MISSIONS)[number] | null>(null);
  const [loadedSpaceImages, setLoadedSpaceImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    SPACE_OBJECTS.forEach((asset) => {
      const img = new Image();
      img.src = asset.imageUrl;
    });
  }, []);

  useEffect(() => {
    const canvas = moonCanvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const cycle = 29.530588;
    let frame = 0;
    const phases = ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 'Full Moon', 'Waning Gibbous', 'Third Quarter', 'Waning Crescent'];
    const render = () => {
      const size = Math.min(canvas.clientWidth || 280, canvas.clientHeight || 280);
      const ratio = window.devicePixelRatio || 1;
      if (canvas.width !== size * ratio || canvas.height !== size * ratio) { canvas.width = size * ratio; canvas.height = size * ratio; }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const cx = size / 2; const cy = size / 2; const radius = size * 0.4;
      const phaseAngle = (moonAge / cycle) * Math.PI * 2;
      const illumination = (1 - Math.cos(phaseAngle)) / 2;
      context.clearRect(0, 0, size, size);
      context.save(); context.translate(cx, cy); context.scale(southernHemisphere ? -1 : 1, 1);
      const aura = context.createRadialGradient(0, 0, radius * 0.75, 0, 0, radius * 1.35); aura.addColorStop(0, `rgba(125,211,252,${0.08 + illumination * 0.24})`); aura.addColorStop(1, 'rgba(168,85,247,0)'); context.fillStyle = aura; context.beginPath(); context.arc(0, 0, radius * 1.4, 0, Math.PI * 2); context.fill();
      context.beginPath(); context.arc(0, 0, radius, 0, Math.PI * 2); context.clip();
      const surface = context.createRadialGradient(-radius * 0.3, -radius * 0.35, radius * 0.05, 0, 0, radius); surface.addColorStop(0, '#f8fafc'); surface.addColorStop(0.55, '#cbd5e1'); surface.addColorStop(1, '#475569'); context.fillStyle = surface; context.fillRect(-radius, -radius, radius * 2, radius * 2);
      const shadow = context.createLinearGradient(-radius, 0, radius, 0); shadow.addColorStop(0, 'rgba(2,6,23,.98)'); shadow.addColorStop(0.48, 'rgba(2,6,23,.98)'); shadow.addColorStop(0.52, 'rgba(2,6,23,0)'); shadow.addColorStop(1, 'rgba(2,6,23,0)');
      const terminator = Math.cos(phaseAngle) * radius; context.fillStyle = shadow; context.save(); context.translate(terminator, 0); context.scale(Math.abs(Math.cos(phaseAngle)) || 0.01, 1); context.beginPath(); context.ellipse(0, 0, radius, radius, 0, 0, Math.PI * 2); context.fill(); context.restore();
      context.fillStyle = 'rgba(30,41,59,.22)'; const craters = [[-.28,-.3,.18],[.2,-.15,.22],[-.35,.12,.26],[.1,.28,.15],[.02,.58,.07]]; craters.forEach(([x,y,r]) => { context.beginPath(); context.ellipse(x * radius, y * radius, r * radius, r * radius * .72, 0, 0, Math.PI * 2); context.fill(); });
      context.restore(); context.strokeStyle = 'rgba(186,230,253,.45)'; context.lineWidth = 1; context.beginPath(); context.arc(cx, cy, radius, 0, Math.PI * 2); context.stroke();
      if (moonPlaying) { setMoonAge((age) => (age + 0.015 * moonSpeed) % cycle); frame = requestAnimationFrame(render); }
    };
    render();
    const onResize = () => render(); window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); if (frame) cancelAnimationFrame(frame); };
  }, [moonAge, moonPlaying, moonSpeed, southernHemisphere]);

  useEffect(() => {
    if (!moonPlaying) return;
    const timer = window.setInterval(() => setMoonAge((age) => (age + moonSpeed * 0.4) % 29.53059), 30);
    return () => window.clearInterval(timer);
  }, [moonPlaying, moonSpeed]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === '1') setMoonSpeed(0.5);
      if (event.key === '2') setMoonSpeed(1);
      if (event.key === '3') setMoonSpeed(2.5);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Cosmic Scale State
  const [scaleStep, setScaleStep] = useState<number>(0);

  // Daily Fact State
  const [factIdx, setFactIdx] = useState<number>(0);

  // Calculator States
  const [userEarthAge, setUserEarthAge] = useState<number>(16);
  const [userWeightKg, setUserWeightKg] = useState<number>(60);

  // Quiz State
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);

  // Sounds of the Cosmos State
  const [activeTrack, setActiveTrack] = useState<CosmicTrack>(COSMIC_TRACKS[0]);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioVolume, setAudioVolume] = useState(0.72);
  const audioContextRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioNodesRef = useRef<AudioNode[]>([]);
  const visualizerRef = useRef<HTMLCanvasElement>(null);

  // Live IST Time
  const [istTimeStr, setIstTimeStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        timeZone: 'Asia/Kolkata',
        hour12: true,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      };
      setIstTimeStr(now.toLocaleString('en-IN', options));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = visualizerRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    let frame = 0;
    const draw = () => {
      const width = canvas.clientWidth * window.devicePixelRatio;
      const height = canvas.clientHeight * window.devicePixelRatio;
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      context.clearRect(0, 0, width, height);
      const analyser = analyserRef.current;
      const data = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;
      analyser?.getByteFrequencyData(data!);
      const bars = data ? Math.min(64, data.length) : 64;
      const barWidth = width / bars;
      for (let index = 0; index < bars; index += 1) {
        const measured = data ? data[index] / 255 : 0.12 + Math.abs(Math.sin(index * 0.42 + frame / 24)) * 0.1;
        const barHeight = Math.max(3, height * 0.68 * (isAudioPlaying ? measured : measured * 0.25));
        const gradient = context.createLinearGradient(0, height - barHeight, 0, height);
        gradient.addColorStop(0, 'rgba(103, 232, 249, 0.95)');
        gradient.addColorStop(1, 'rgba(168, 85, 247, 0.2)');
        context.fillStyle = gradient;
        context.fillRect(index * barWidth + 1, (height - barHeight) / 2, Math.max(2, barWidth - 3), barHeight);
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [isAudioPlaying]);

  const stopCosmicAudio = () => {
    audioNodesRef.current.forEach((node) => {
      try {
        if (node instanceof OscillatorNode || node instanceof AudioBufferSourceNode) node.stop();
      } catch {}
      try { node.disconnect(); } catch {}
    });
    audioNodesRef.current = [];
    try { masterGainRef.current?.disconnect(); } catch {}
    try { analyserRef.current?.disconnect(); } catch {}
    masterGainRef.current = null;
    analyserRef.current = null;
    setIsAudioPlaying(false);
  };

  const createCosmicSound = (track: CosmicTrack, context: AudioContext, output: GainNode) => {
    const nodes: AudioNode[] = [];
    const keep = <T extends AudioNode>(node: T) => { nodes.push(node); return node; };
    const oscillator = (type: OscillatorType, frequency: number, gainAmount: number, detune = 0) => {
      const osc = keep(context.createOscillator());
      const gain = keep(context.createGain());
      osc.type = type;
      osc.frequency.value = frequency;
      osc.detune.value = detune;
      gain.gain.value = gainAmount;
      osc.connect(gain).connect(output);
      osc.start();
      return { osc, gain };
    };
    const filterNoise = (filterType: BiquadFilterType, frequency: number, gainAmount: number, brown = false) => {
      const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
      const values = buffer.getChannelData(0);
      let last = 0;
      for (let index = 0; index < values.length; index += 1) {
        const white = Math.random() * 2 - 1;
        last = brown ? (last + white * 0.08) / 1.02 : white;
        values[index] = last * (brown ? 3.5 : 0.7);
      }
      const source = keep(context.createBufferSource());
      const filter = keep(context.createBiquadFilter());
      const gain = keep(context.createGain());
      source.buffer = buffer;
      source.loop = true;
      filter.type = filterType;
      filter.frequency.value = frequency;
      gain.gain.value = gainAmount;
      source.connect(filter).connect(gain).connect(output);
      source.start();
      return { source, filter, gain };
    };
    const lfo = (frequency: number, amount: number, target: AudioParam, type: OscillatorType = 'sine') => {
      const modulator = keep(context.createOscillator());
      const depth = keep(context.createGain());
      modulator.type = type;
      modulator.frequency.value = frequency;
      depth.gain.value = amount;
      modulator.connect(depth).connect(target);
      modulator.start();
      return modulator;
    };

    if (track.id === 'sun') {
      const rumble = oscillator('sine', 35, 0.28);
      lfo(0.2, 7, rumble.osc.frequency);
      filterNoise('lowpass', 180, 0.42, true);
    } else if (track.id === 'perseus') {
      // NASA's original pressure wave is 57 octaves below middle C. This is a
      // faithful audible resynthesis: the measured slow movement is retained,
      // while layered harmonics and filtered gas-noise give the black-hole echo
      // the immense, resonant character of the Chandra sonification.
      const drone = oscillator('sine', 55, 0.2);
      const fifth = oscillator('sine', 82.41, 0.1);
      const harmonic = oscillator('triangle', 110, 0.055);
      const resonance = keep(context.createBiquadFilter());
      const gas = filterNoise('lowpass', 240, 0.16, true);
      resonance.type = 'bandpass'; resonance.frequency.value = 110; resonance.Q.value = 8;
      drone.gain.disconnect(); fifth.gain.disconnect(); harmonic.gain.disconnect();
      drone.gain.connect(resonance); fifth.gain.connect(resonance); harmonic.gain.connect(resonance);
      resonance.connect(output);
      lfo(0.075, 9, drone.osc.frequency);
      lfo(0.075, 14, fifth.osc.frequency);
      lfo(0.045, 45, resonance.frequency);
      lfo(0.11, 0.08, gas.gain.gain);
    } else if (track.id === 'saturn') {
      const whistle = oscillator('sine', 900, 0.14);
      whistle.osc.frequency.setValueAtTime(900, context.currentTime);
      whistle.osc.frequency.exponentialRampToValueAtTime(2200, context.currentTime + 7);
      lfo(0.12, 180, whistle.osc.frequency);
    } else if (track.id === 'pulsar') {
      // A ~1.5 Hz pulse rate makes the timing legible, while a short bright
      // ring and low thump evoke the rotating neutron-star signal.
      const click = keep(context.createOscillator());
      const ring = keep(context.createOscillator());
      const pulseGain = keep(context.createGain());
      const ringGain = keep(context.createGain());
      const punchFilter = keep(context.createBiquadFilter());
      punchFilter.type = 'lowpass'; punchFilter.frequency.value = 420; punchFilter.Q.value = 2;
      click.type = 'square'; click.frequency.value = 92; click.detune.value = -8; pulseGain.gain.value = 0;
      ring.type = 'sine'; ring.frequency.value = 880; ringGain.gain.value = 0;
      click.connect(pulseGain).connect(punchFilter).connect(output);
      ring.connect(ringGain).connect(output); click.start(); ring.start();
      const pulseLoop = () => {
        if (!audioNodesRef.current.includes(pulseGain)) return;
        const now = context.currentTime;
        pulseGain.gain.cancelScheduledValues(now); ringGain.gain.cancelScheduledValues(now);
        pulseGain.gain.setValueAtTime(0.001, now);
        pulseGain.gain.linearRampToValueAtTime(0.34, now + 0.008);
        pulseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        ringGain.gain.setValueAtTime(0.001, now);
        ringGain.gain.linearRampToValueAtTime(0.16, now + 0.018);
        ringGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        window.setTimeout(pulseLoop, 667);
      };
      pulseLoop();
    } else if (track.id === 'earth') {
      // Whistler-mode waves are shifted into hearing; NASA references a mean
      // near 1.4 kHz. Repeat a descending chirp instead of a static noise bed.
      const whistler = filterNoise('bandpass', 1400, 0.16, false);
      const hiss = filterNoise('highpass', 900, 0.055, false);
      const chirpLoop = () => {
        if (!audioNodesRef.current.includes(whistler.source)) return;
        const now = context.currentTime;
        whistler.filter.frequency.cancelScheduledValues(now);
        whistler.filter.frequency.setValueAtTime(2400, now);
        whistler.filter.frequency.exponentialRampToValueAtTime(520, now + 1.35);
        whistler.gain.gain.cancelScheduledValues(now);
        whistler.gain.gain.setValueAtTime(0.001, now);
        whistler.gain.gain.linearRampToValueAtTime(0.2, now + 0.035);
        whistler.gain.gain.exponentialRampToValueAtTime(0.001, now + 1.42);
        window.setTimeout(chirpLoop, 1550);
      };
      chirpLoop();
    } else if (track.id === 'jupiter') {
      const left = oscillator('sawtooth', 115, 0.13, -7);
      const right = oscillator('sawtooth', 119, 0.13, 7);
      const sweep = keep(context.createBiquadFilter());
      sweep.type = 'bandpass'; sweep.frequency.value = 400; sweep.Q.value = 5;
      left.gain.disconnect(); right.gain.disconnect();
      left.gain.connect(sweep); right.gain.connect(sweep); sweep.connect(output);
      lfo(0.11, 700, sweep.frequency, 'triangle');
    }
    return nodes;
  };

  const startCosmicAudio = async (track: CosmicTrack) => {
    const context = audioContextRef.current ?? new AudioContext();
    audioContextRef.current = context;
    if (context.state === 'suspended') await context.resume();
    stopCosmicAudio();
    const output = context.createGain(); output.gain.value = audioVolume;
    const analyser = context.createAnalyser(); analyser.fftSize = 128; output.connect(analyser); analyser.connect(context.destination);
    masterGainRef.current = output; analyserRef.current = analyser;
    audioNodesRef.current = createCosmicSound(track, context, output);
    setIsAudioPlaying(true);
  };

  const selectCosmicTrack = (track: CosmicTrack) => { stopCosmicAudio(); setActiveTrack(track); };
  const toggleCosmicAudio = async () => { if (isAudioPlaying) stopCosmicAudio(); else await startCosmicAudio(activeTrack); };
  const restartCosmicAudio = async () => { await startCosmicAudio(activeTrack); };

  useEffect(() => () => { stopCosmicAudio(); audioContextRef.current?.close(); }, []);

  const handleNextFact = () => {
    setFactIdx((prev) => (prev + 1) % COSMIC_FACTS.length);
  };

  return (
    <div className="relative min-h-screen w-full bg-slate-950 text-slate-100 font-sans flex flex-col selection:bg-cyan-500/30 selection:text-cyan-200 overflow-x-hidden">
      
      {/* 1. CINEMATIC BACKGROUND LAYER */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black opacity-95" />
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[140px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-cyan-600/10 rounded-full blur-[160px] animate-pulse" />
        <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:36px_36px] opacity-15" />
      </div>

      {/* 2. NAVIGATION HEADER */}
      <header className="relative z-30 sticky top-0 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl px-4 md:px-8 h-16 flex items-center justify-between font-mono">
        {/* NOVUS Ecosystem Brand */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('home')}>
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-fuchsia-500 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.4)]">
            <Zap className="h-5 w-5 text-black fill-black" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-slate-800 text-cyan-400 px-1.5 py-0.5 rounded border border-slate-700">NOVUS</span>
              <h1 className="text-base font-extrabold tracking-wider text-slate-100 uppercase">
                Astra<span className="text-cyan-400">NOVA</span>
              </h1>
            </div>
            <p className="text-[9px] text-slate-400 tracking-widest hidden sm:block">EXPLORE. UNDERSTAND. IMAGINE.</p>
          </div>
        </div>

        {/* Workspace Nav Pills */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('home')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'home' ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => setActiveTab('solar')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'solar' ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Solar System
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'ai' ? 'bg-fuchsia-500 text-black font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            COSMOS SOUNDS
          </button>
          <button
            onClick={() => setActiveTab('blackhole')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'blackhole' ? 'bg-indigo-500 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Black Hole
          </button>
          <button
            onClick={() => setActiveTab('moon')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'moon' ? 'bg-amber-400 text-black font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Moon
          </button>
          <button onClick={() => setActiveTab('objects')} className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'objects' ? 'bg-fuchsia-500 text-black font-bold' : 'text-slate-400 hover:text-slate-200'}`}>Space Gallery</button>
          <button onClick={() => setActiveTab('missions')} className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'missions' ? 'bg-amber-400 text-black font-bold' : 'text-slate-400 hover:text-slate-200'}`}>Missions</button>
          <button
            onClick={() => setActiveTab('scale')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'scale' ? 'bg-emerald-500 text-black font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Cosmic Scale
          </button>
          <button
            onClick={() => setActiveTab('novus')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'novus' ? 'bg-slate-700 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            NOVUS
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 rounded-xl border border-cyan-500/20 bg-slate-900/70 px-3 py-1.5 text-[10px] text-cyan-200">
            <Clock className="h-3.5 w-3.5 text-cyan-400" />
            <span>IST {istTimeStr || '—'}</span>
          </div>
          <button
            onClick={() => setActiveTab('solar')}
            className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-indigo-500 text-black font-bold px-4 py-1.5 rounded-xl text-xs hover:opacity-90 transition-opacity shadow-[0_0_15px_rgba(6,182,212,0.4)]"
          >
            <Compass className="h-4 w-4" />
            <span className="hidden sm:inline">Launch System</span>
          </button>
        </div>
      </header>

      {/* 3. MAIN WORKSPACE CONTAINER */}
      <main className="relative z-10 flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
        
        {/* MOBILE MENU NAV */}
        <div className="lg:hidden flex overflow-x-auto gap-2 pb-4 mb-4 text-xs font-mono scrollbar-none">
          {['home', 'solar', 'ai', 'blackhole', 'moon', 'objects', 'missions', 'scale', 'novus'].map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t as any)}
              className={`px-3 py-1.5 rounded-lg capitalize whitespace-nowrap border border-slate-800 ${
                activeTab === t ? 'bg-cyan-500 text-black font-bold' : 'bg-slate-900 text-slate-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* DAILY FACT BANNER */}
        <div className="mb-6 bg-gradient-to-r from-indigo-950/60 via-slate-900/80 to-slate-950 border border-indigo-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] text-amber-400 uppercase tracking-widest font-bold">TODAY'S COSMIC FACT</span>
              <p className="text-xs text-slate-200 mt-0.5 font-sans leading-relaxed">{COSMIC_FACTS[factIdx]}</p>
            </div>
          </div>
          <button
            onClick={handleNextFact}
            className="flex items-center gap-1.5 text-xs text-cyan-400 bg-cyan-950/50 hover:bg-cyan-900/50 px-3 py-1.5 rounded-xl border border-cyan-800/50 transition-colors whitespace-nowrap"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Give me another fact</span>
          </button>
        </div>

        {/* PAGE TAB 1: HOMEPAGE */}
        {activeTab === 'home' && (
          <div className="space-y-12">
            
            {/* HERO SECTION */}
            <div className="text-center space-y-6 py-8 md:py-12">
              <div className="inline-flex items-center gap-2 bg-slate-900 border border-slate-800 px-4 py-1.5 rounded-full text-xs font-mono text-cyan-400">
                <CircleDot className="h-3.5 w-3.5 animate-pulse text-cyan-400" />
                <span>INTERACTIVE ASTRONOMY FOR EVERYONE</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black tracking-tight text-slate-100 uppercase">
                Explore. Understand. <br />
                <span className="bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400 bg-clip-text text-transparent">
                  Imagine the Universe.
                </span>
              </h1>
              <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
                Space is enormous, but understanding it shouldn't be complicated. AstraNOVA makes space exploration intuitive, visual, and mind-blowing for beginners and aspiring stargazers.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2 font-mono text-xs">
                <button
                  onClick={() => setActiveTab('solar')}
                  className="bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold px-6 py-3 rounded-xl shadow-[0_0_25px_rgba(6,182,212,0.4)] transition-all flex items-center gap-2"
                >
                  <Compass className="h-4 w-4" />
                  <span>EXPLORE SOLAR SYSTEM</span>
                </button>
                <button
                  onClick={() => setActiveTab('ai')}
                  className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold px-6 py-3 rounded-xl transition-all flex items-center gap-2"
                >
                  <Brain className="h-4 w-4 text-fuchsia-400" />
                  <span>HEAR THE COSMOS</span>
                </button>
              </div>
            </div>

            {/* HOMEPAGE FEATURE GRID */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono">
              <div
                onClick={() => setActiveTab('solar')}
                className="group cursor-pointer bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 hover:border-cyan-500/50 transition-all hover:bg-slate-900/60"
              >
                <div className="h-10 w-10 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Globe className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-100 group-hover:text-cyan-400 transition-colors">
                  Solar System Explorer
                </h3>
                <p className="text-xs text-slate-400 mt-2 font-sans leading-relaxed">
                  Interactive orbit movement, 8 detailed planets, accurate facts, speed controls, and quick comparisons.
                </p>
              </div>

              <div
                onClick={() => setActiveTab('blackhole')}
                className="group cursor-pointer bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 hover:border-indigo-500/50 transition-all hover:bg-slate-900/60"
              >
                <div className="h-10 w-10 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/40 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <CircleDot className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-100 group-hover:text-indigo-400 transition-colors">
                  Black Hole Simulator
                </h3>
                <p className="text-xs text-slate-400 mt-2 font-sans leading-relaxed">
                  Adjust mass and spin to see event horizon lensing and accretion disk shifts in real-time.
                </p>
              </div>

              <div
                onClick={() => setActiveTab('ai')}
                className="group cursor-pointer bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 hover:border-fuchsia-500/50 transition-all hover:bg-slate-900/60"
              >
                <div className="h-10 w-10 rounded-xl bg-fuchsia-500/20 text-fuchsia-400 border border-fuchsia-500/40 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Brain className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-100 group-hover:text-fuchsia-400 transition-colors">
                  AstraNOVA COSMOS SOUNDS
                </h3>
                <p className="text-xs text-slate-400 mt-2 font-sans leading-relaxed">
                  Listen to NASA sonifications and feel the hidden frequencies of planets, stars, and deep space.
                </p>
              </div>
            </div>

            {/* QUICK CALCULATORS PREVIEW */}
            <div className="bg-slate-900/30 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6 font-mono">
                <div className="flex items-center gap-2">
                  <Scale className="h-5 w-5 text-emerald-400" />
                  <h2 className="text-base font-bold text-slate-100 uppercase">ASTRONOMY CALCULATORS</h2>
                </div>

              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                  <span className="text-cyan-400 font-bold block">🎂 Planet Age Calculator</span>
                  <div className="flex items-center gap-3">
                    <label className="text-slate-400">Earth Age:</label>
                    <input
                      type="number"
                      value={userEarthAge}
                      onChange={(e) => setUserEarthAge(Number(e.target.value))}
                      className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-100 w-20 focus:outline-none focus:border-cyan-500"
                    />
                    <span className="text-slate-500">years</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2 text-[11px]">
                    <div className="bg-slate-900 p-2 rounded">Mercury: <strong className="text-cyan-300">{(userEarthAge * (365 / 88)).toFixed(1)} yrs</strong></div>
                    <div className="bg-slate-900 p-2 rounded">Mars: <strong className="text-red-300">{(userEarthAge * (365 / 687)).toFixed(1)} yrs</strong></div>
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                  <span className="text-emerald-400 font-bold block">⚖️ Planetary Weight Calculator</span>
                  <div className="flex items-center gap-3">
                    <label className="text-slate-400">Earth Weight:</label>
                    <input
                      type="number"
                      value={userWeightKg}
                      onChange={(e) => setUserWeightKg(Number(e.target.value))}
                      className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-100 w-20 focus:outline-none focus:border-emerald-500"
                    />
                    <span className="text-slate-500">kg</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2 text-[11px]">
                    <div className="bg-slate-900 p-2 rounded">Moon: <strong className="text-amber-300">{(userWeightKg * 0.166).toFixed(1)} kg</strong></div>
                    <div className="bg-slate-900 p-2 rounded">Jupiter: <strong className="text-orange-300">{(userWeightKg * 2.36).toFixed(1)} kg</strong></div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* PAGE TAB 2: SOLAR SYSTEM INTERACTIVE WORKSPACE */}
        {activeTab === 'solar' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono">
            
            {/* LEFT: INTERACTIVE ORBIT CANVAS */}
            <div className="lg:col-span-8 border border-slate-800/80 rounded-2xl bg-slate-900/30 backdrop-blur-md relative flex items-center justify-center overflow-hidden min-h-[480px] p-4">
              
              {/* Controls Bar */}
              <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 bg-slate-950/80 border border-slate-800 px-4 py-2 rounded-xl text-xs">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsOrbitPaused(!isOrbitPaused)}
                    className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded-lg text-slate-200 transition-colors"
                  >
                    {isOrbitPaused ? <Play className="h-3.5 w-3.5 text-emerald-400" /> : <Pause className="h-3.5 w-3.5 text-amber-400" />}
                    <span>{isOrbitPaused ? 'Resume' : 'Pause'}</span>
                  </button>
                  <div className="flex items-center gap-1 bg-slate-900 px-2 py-1 rounded border border-slate-800">
                    <span className="text-slate-500">Speed:</span>
                    {[1, 2, 5].map((s) => (
                      <button
                        key={s}
                        onClick={() => setOrbitSpeed(s)}
                        className={`px-1.5 py-0.5 rounded text-[10px] ${
                          orbitSpeed === s ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400'
                        }`}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>
                </div>
                <span className="text-[11px] text-cyan-400 hidden sm:inline">Click any planet to inspect details</span>
              </div>

              {/* ORBIT SYSTEM VISUALIZATION */}
              <div className="relative flex items-center justify-center scale-75 sm:scale-95 md:scale-100 my-12">
                
                {/* Central Sun */}
                <button
                  onClick={() => setSelectedPlanet(PLANETS_DATA.sun)}
                  className="z-20 relative rounded-full transition-transform hover:scale-110"
                  title="The Sun"
                >
                  <div
                    aria-label="Solar star"
                    className={`h-16 w-16 rounded-full ${PLANETS_DATA.sun.glowColor}`}
                    style={{
                      background: 'radial-gradient(circle at 35% 30%, #fff7c2 0%, #ffd45a 28%, #f59e0b 62%, #c2410c 100%)'
                    }}
                  />
                </button>

                {/* Planet Orbits */}
                {Object.values(PLANETS_DATA)
                  .filter((p) => p.id !== 'sun')
                  .map((planet) => {
                    const isSelected = selectedPlanet.id === planet.id;
                    const durationSec = isOrbitPaused ? 0 : planet.orbitDuration / orbitSpeed;

                    return (
                      <React.Fragment key={planet.id}>
                        {/* Orbit Ring */}
                        <div
                          className="absolute rounded-full border border-slate-800/80 pointer-events-none"
                          style={{
                            width: `${planet.distancePx * 2}px`,
                            height: `${planet.distancePx * 2}px`
                          }}
                        />

                        {/* Animated Orbit Container */}
                        <div
                          className="absolute rounded-full flex items-center justify-center pointer-events-none"
                          style={{
                            width: `${planet.distancePx * 2}px`,
                            height: `${planet.distancePx * 2}px`,
                            animation: durationSec > 0 ? `orbitSpin ${durationSec}s linear infinite` : 'none'
                          }}
                        >
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelectedPlanet(planet);
                            }}
                            style={{
                              width: `${planet.sizePx}px`,
                              height: `${planet.sizePx}px`,
                              transform: `translateX(${planet.distancePx}px)`,
                              background: {
                                mercury: 'radial-gradient(circle at 32% 28%, #d6d3d1 0%, #78716c 45%, #292524 100%)',
                                venus: 'radial-gradient(circle at 30% 25%, #fff1b8 0%, #d6a64a 45%, #7c4418 100%)',
                                earth: 'radial-gradient(circle at 30% 25%, #dbeafe 0%, #38bdf8 28%, #14532d 58%, #172554 100%)',
                                mars: 'radial-gradient(circle at 32% 26%, #fdba74 0%, #c2410c 45%, #571c0b 100%)',
                                jupiter: 'radial-gradient(ellipse at 50% 35%, #fef3c7 0%, #c08457 30%, #92400e 52%, #f5d0a9 66%, #78350f 100%)',
                                saturn: 'radial-gradient(circle at 32% 27%, #fff7c2 0%, #d6b875 42%, #765b32 100%)',
                                uranus: 'radial-gradient(circle at 30% 25%, #ecfeff 0%, #67e8f9 42%, #155e75 100%)',
                                neptune: 'radial-gradient(circle at 30% 25%, #bfdbfe 0%, #2563eb 44%, #172554 100%)'
                              }[planet.id]
                            }}
                            className={`pointer-events-auto relative z-30 rounded-full ${planet.glowColor} transition-shadow hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${
                              isSelected ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-950' : ''
                            }`}
                            title={`Inspect ${planet.name}`}
                            aria-label={`Inspect ${planet.name}`}
                          />
                        </div>
                      </React.Fragment>
                    );
                  })}
              </div>

              <style jsx>{`
                @keyframes orbitSpin {
                  from { transform: rotate(0deg); }
                  to { transform: rotate(360deg); }
                }
              `}</style>
            </div>

            {/* RIGHT: PLANET INSPECTOR PANEL */}
            <div className="lg:col-span-4 border border-slate-800/80 rounded-2xl bg-slate-900/40 backdrop-blur-md p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] text-cyan-400 uppercase tracking-widest block font-bold">
                      {selectedPlanet.type}
                    </span>
                    <h2 className="text-2xl font-black text-slate-100">{selectedPlanet.name}</h2>
                    <p className="text-xs text-slate-400 font-sans mt-0.5">{selectedPlanet.tagline}</p>
                  </div>
                  <div className={`h-8 w-8 rounded-full ${selectedPlanet.color} ${selectedPlanet.glowColor}`} />
                </div>

                {/* Quick Stats Grid */}
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-slate-500 text-[10px] flex items-center gap-1 mb-0.5">
                      <Compass className="h-3 w-3 text-cyan-400" /> DISTANCE
                    </span>
                    <p className="font-bold text-slate-200">{selectedPlanet.distanceFromSun}</p>
                  </div>

                  <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-slate-500 text-[10px] flex items-center gap-1 mb-0.5">
                      <Globe className="h-3 w-3 text-emerald-400" /> DIAMETER
                    </span>
                    <p className="font-bold text-slate-200">{selectedPlanet.diameter}</p>
                  </div>

                  <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-slate-500 text-[10px] flex items-center gap-1 mb-0.5">
                      <Weight className="h-3 w-3 text-fuchsia-400" /> MASS
                    </span>
                    <p className="font-bold text-slate-200">{selectedPlanet.mass}</p>
                  </div>

                  <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-slate-500 text-[10px] flex items-center gap-1 mb-0.5">
                      <Flame className="h-3 w-3 text-amber-400" /> AVG TEMP
                    </span>
                    <p className="font-bold text-slate-200">{selectedPlanet.avgTemp}</p>
                  </div>

                  <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-slate-500 text-[10px] flex items-center gap-1 mb-0.5">
                      <Clock className="h-3 w-3 text-indigo-400" /> DAY LENGTH
                    </span>
                    <p className="font-bold text-slate-200">{selectedPlanet.dayLength}</p>
                  </div>

                  <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-slate-500 text-[10px] flex items-center gap-1 mb-0.5">
                      <CircleDot className="h-3 w-3 text-cyan-400" /> {selectedPlanet.id === 'sun' ? 'PLANETS ORBITS' : 'MOONS'}
                    </span>
                    <p className="font-bold text-slate-200">{selectedPlanet.moons}</p>
                  </div>
                </div>

                {/* About Paragraph */}
                <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl text-xs space-y-1">
                  <span className="text-cyan-400 font-bold block text-[11px]">ABOUT {selectedPlanet.name.toUpperCase()}</span>
                  <p className="text-slate-300 font-sans leading-relaxed text-[11px]">{selectedPlanet.about}</p>
                </div>

                {/* Did You Know */}
                <div className="bg-gradient-to-br from-amber-950/30 to-slate-950 border border-amber-500/30 p-3.5 rounded-xl text-xs space-y-1">
                  <span className="text-amber-400 font-bold flex items-center gap-1 text-[11px]">
                    <Sparkles className="h-3.5 w-3.5" /> DID YOU KNOW?
                  </span>
                  <p className="text-slate-200 font-sans leading-relaxed text-[11px]">{selectedPlanet.didYouKnow}</p>
                </div>
              </div>

              {/* Planet Selector Pills */}
              <div className="flex items-center gap-1 overflow-x-auto pt-2 border-t border-slate-800">
                {Object.values(PLANETS_DATA).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPlanet(p)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap transition-colors ${
                      selectedPlanet.id === p.id ? 'bg-cyan-500 text-black' : 'bg-slate-950 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* PAGE TAB 3: BLACK HOLE SIMULATOR */}
        {activeTab === 'blackhole' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono">
            {/* BLACK HOLE VISUAL CANVAS */}
            <div className="lg:col-span-7 border border-indigo-900/50 rounded-2xl bg-slate-950 p-6 flex flex-col items-center justify-center min-h-[420px] relative overflow-hidden">
              <div className="absolute top-4 left-4 text-xs text-indigo-400 flex items-center gap-2">
                <CircleDot className="h-4 w-4 animate-spin" />
                <span>GRAVITATIONAL LENSING VISUALIZER</span>
              </div>

              {/* Dynamic Animated Black Hole SVG */}
              <div className="relative flex items-center justify-center my-8">
                {/* Outer Accretion Glow */}
                <div
                  className="absolute rounded-full bg-gradient-to-tr from-amber-500 via-orange-600 to-indigo-600 opacity-80 blur-2xl animate-pulse"
                  style={{
                    width: `${bhMass * 14 + 100}px`,
                    height: `${bhMass * 14 + 100}px`,
                    transform: `rotate(${bhSpin * 3.6}deg)`
                  }}
                />
                {/* Accretion Ring */}
                <div
                  className="absolute rounded-full border-4 border-amber-400/80 border-t-indigo-500/80 animate-spin"
                  style={{
                    width: `${bhMass * 12 + 60}px`,
                    height: `${bhMass * 4 + 20}px`,
                    animationDuration: `${Math.max(1, 10 - bhSpin / 10)}s`
                  }}
                />
                {/* Event Horizon (Black Center) */}
                <div
                  className="z-10 rounded-full bg-black border border-indigo-500/50 shadow-[0_0_50px_rgba(0,0,0,1)] flex items-center justify-center"
                  style={{
                    width: `${bhMass * 8 + 30}px`,
                    height: `${bhMass * 8 + 30}px`
                  }}
                >
                  <span className="text-[9px] text-slate-600 font-bold">SINGULARITY</span>
                </div>
              </div>

              <p className="text-xs text-slate-400 text-center max-w-sm mt-4 font-sans">
                Adjust controls on the right to alter the mass and spin parameters of the event horizon.
              </p>
            </div>

            {/* SIMULATOR CONTROLS & PHYSICS EXPLANATION */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-5">
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-indigo-400" />
                  <span>SIMULATOR CONTROLS</span>
                </h3>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Black Hole Mass:</span>
                    <span className="text-indigo-400 font-bold">{bhMass} Solar Masses ($M_\odot$)</span>
                  </div>
                  <input
                    type="range"
                    min="3"
                    max="30"
                    value={bhMass}
                    onChange={(e) => setBhMass(Number(e.target.value))}
                    className="w-full accent-indigo-500 bg-slate-950"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Rotation / Spin Speed:</span>
                    <span className="text-amber-400 font-bold">{bhSpin}% Speed of Light</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="99"
                    value={bhSpin}
                    onChange={(e) => setBhSpin(Number(e.target.value))}
                    className="w-full accent-amber-500 bg-slate-950"
                  />
                </div>
              </div>

              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-3 font-sans">
                <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest">
                  WHAT IS HAPPENING?
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  As you increase <strong>Mass</strong>, the radius of the <em>Event Horizon</em> (the boundary where nothing, not even light, can escape) grows wider. Increasing <strong>Spin</strong> speeds up the rotation of the <em>Accretion Disk</em>—superheated gas and dust orbiting the black hole at near light speed.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* PAGE TAB 4: MOON EXPLORER */}
        {activeTab === 'moon' && (
          <div className="min-h-[620px] flex items-center justify-center px-4 py-8">
            <section className="simulator-container w-full max-w-[500px] rounded-[20px] border border-white/10 bg-white/[0.05] p-6 text-center shadow-[0_20px_50px_rgba(0,0,0,.5)] backdrop-blur-[10px] sm:p-10">
              <h1 className="mb-2 text-2xl font-semibold tracking-wide text-slate-100">Lunar Cycle Simulator</h1>
              <p className="mb-8 text-sm text-slate-400">Drag the slider or animate to watch the moon evolve</p>
              <div className="relative mx-auto mb-8 h-[200px] w-[200px] rounded-full shadow-[0_0_30px_rgba(254,240,138,.15)]">
                <svg className="h-full w-full" viewBox="-1 -1 2 2" role="img" aria-label="Mathematical moon phase">
                  <circle cx="0" cy="0" r="1" fill="#1e293b" />
                  <path fill="#ffffff" d={getMoonLitPath((moonAge / 29.53059) * 100)} />
                </svg>
              </div>
              <div className="mb-8">
                <div className="mb-1 h-9 text-2xl font-bold text-blue-400">{['New Moon','Waxing Crescent','First Quarter','Waxing Gibbous','Full Moon','Waning Gibbous','Third Quarter','Waning Crescent'][Math.round((moonAge / 29.53059) * 8) % 8]}</div>
                <p className="mt-2 min-h-[42px] text-left text-[0.85rem] leading-[1.4] text-slate-400">{MOON_PHASE_DESCRIPTIONS[['New Moon','Waxing Crescent','First Quarter','Waxing Gibbous','Full Moon','Waning Gibbous','Third Quarter','Waning Crescent'][Math.round((moonAge / 29.53059) * 8) % 8]]}</p>
                <div className="mb-[15px] mt-4 flex justify-between gap-1.5"><button type="button" onClick={() => { setMoonPlaying(false); setMoonAge(0); }} className="rounded-lg border border-slate-600 px-2.5 py-1 text-xs text-slate-300">New</button><button type="button" onClick={() => { setMoonPlaying(false); setMoonAge(7.38265); }} className="rounded-lg border border-slate-600 px-2.5 py-1 text-xs text-slate-300">1st Qtr</button><button type="button" onClick={() => { setMoonPlaying(false); setMoonAge(14.765295); }} className="rounded-lg border border-slate-600 px-2.5 py-1 text-xs text-slate-300">Full</button><button type="button" onClick={() => { setMoonPlaying(false); setMoonAge(22.14794); }} className="rounded-lg border border-slate-600 px-2.5 py-1 text-xs text-slate-300">3rd Qtr</button></div>
                <div className="flex justify-around rounded-xl bg-black/20 p-3">
                  <div><span className="mb-1 block text-[.7rem] uppercase text-slate-400">Illumination</span><span className="text-lg font-semibold">{Math.round((1 - Math.cos((moonAge / 29.53059) * 2 * Math.PI)) / 2 * 100)}%</span></div>
                  <div><span className="mb-1 block text-[.7rem] uppercase text-slate-400">Cycle Progress</span><span className="text-lg font-semibold">{moonAge.toFixed(1)} days</span></div>
                </div>
              </div>
              <div className="flex flex-col gap-5">
                <input type="range" min="0" max="29.53059" step="0.01" value={moonAge} onChange={(event) => setMoonAge(Number(event.target.value))} className="h-1.5 w-full accent-blue-400" aria-label="Lunar cycle progress" />
                <div className="flex justify-center gap-4">
                  <button type="button" onClick={() => setMoonPlaying((playing) => !playing)} className="rounded-full bg-blue-400 px-6 py-2.5 text-sm font-semibold text-black shadow-[0_4px_12px_rgba(96,165,250,.3)]">{moonPlaying ? 'Pause' : 'Play Cycle'}</button>
                  <button type="button" onClick={() => { setMoonPlaying(false); setMoonAge(0); }} className="rounded-full border-2 border-slate-600 bg-transparent px-6 py-2.5 text-sm font-semibold text-slate-100">Reset</button>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* PAGE TAB 5: SPACE OBJECT GALLERY */}
        {activeTab === 'objects' && (
          <>
          <section className="space-y-8 font-mono">
            <div className="max-w-2xl space-y-3"><span className="text-xs tracking-widest text-cyan-400">DEEP-SKY CATALOG</span><h2 className="text-3xl font-black text-white">SPACE GALLERY</h2><p className="text-sm leading-relaxed text-slate-400 font-sans">Verified NASA, ESA, STScI, ESO, and EHT imagery—open any exhibit for the full source and astronomical context.</p></div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SPACE_OBJECTS.map((object, index) => <button type="button" key={object.id} onClick={() => setSelectedSpaceObject(object)} onTouchStart={() => setSelectedSpaceObject(object)} className="gallery-float gallery-card group overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 text-left backdrop-blur-md transition duration-200 hover:-translate-y-2 hover:scale-[1.03] active:-translate-y-2 active:scale-[1.03] hover:border-cyan-400/80 active:border-cyan-400/80 hover:shadow-[0_14px_40px_-10px_rgba(56,189,248,.5),0_0_20px_2px_rgba(168,85,247,.3)] active:shadow-[0_14px_40px_-10px_rgba(56,189,248,.5),0_0_20px_2px_rgba(168,85,247,.3)] [transform:translate3d(0,0,0)] [backface-visibility:hidden] [perspective:1000px] [will-change:transform,opacity,box-shadow]" style={{ animationDelay: `${index * 140}ms` }}><div className={`relative h-40 overflow-hidden bg-gradient-to-br ${object.visual}`}><div className={`absolute inset-0 animate-pulse bg-gradient-to-r from-slate-800 via-slate-600/40 to-slate-800 transition-opacity duration-200 ${loadedSpaceImages[object.id] ? 'opacity-0' : 'opacity-100'}`} aria-hidden="true" /><img src={object.imageUrl} alt={`${object.name} — ${object.source}`} className={`relative h-full w-full object-cover opacity-85 transition duration-700 group-hover:scale-105 group-hover:opacity-100 ${loadedSpaceImages[object.id] ? 'opacity-85' : 'opacity-0'}`} loading="eager" onLoad={() => setLoadedSpaceImages((current) => ({ ...current, [object.id]: true }))} onError={(event) => { if (object.id === 'black-holes') { event.currentTarget.onerror = null; event.currentTarget.src = 'https://upload.wikimedia.org/wikipedia/commons/c/cf/Black_hole_-_Messier_87.jpg'; } }} /><div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" /><div className="absolute bottom-3 left-4 text-xs uppercase tracking-widest text-white/80">{object.type}</div></div><div className="space-y-3 p-4"><div><h3 className="text-base font-bold text-white">{object.name}</h3><p className="mt-1 text-[11px] text-cyan-300">{object.distance}</p></div><p className="font-sans text-xs leading-relaxed text-slate-300">{object.desc}</p><div className="border-t border-slate-800 pt-3"><span className="text-[10px] font-bold uppercase tracking-widest text-fuchsia-300">Verified source</span><p className="mt-1 font-sans text-[11px] leading-relaxed text-slate-400">{object.source}</p>{object.id === 'black-holes' && <p className="mt-2 break-all font-mono text-[9px] leading-relaxed text-cyan-300/80">{object.sourceUrl}</p>}</div></div></button>)}
            </div>
          </section>
          {selectedSpaceObject && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="space-object-title" onClick={() => setSelectedSpaceObject(null)}><div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-cyan-300/30 bg-slate-950/95 shadow-[0_0_80px_rgba(34,211,238,.12)]" onClick={(event) => event.stopPropagation()}><div className="grid md:grid-cols-2"><div className="relative min-h-72 bg-slate-900"><img src={selectedSpaceObject.imageUrl} alt={`${selectedSpaceObject.name} — ${selectedSpaceObject.source}`} className="h-full min-h-72 w-full object-cover" /><div className="absolute left-4 right-4 top-4 rounded-xl border border-cyan-300/40 bg-slate-950/85 px-3 py-2 text-[10px] text-cyan-200"><div className="font-bold uppercase tracking-widest">Source: {selectedSpaceObject.source}</div>{selectedSpaceObject.id === 'black-holes' && <div className="mt-1 break-all font-mono text-[9px] leading-relaxed text-cyan-300/80">{selectedSpaceObject.sourceUrl}</div>}</div></div><div className="space-y-5 p-6 sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] uppercase tracking-[0.24em] text-fuchsia-300">Space Gallery exhibit</p><h2 id="space-object-title" className="mt-2 text-3xl font-black text-white">{selectedSpaceObject.name}</h2></div><button type="button" onClick={() => setSelectedSpaceObject(null)} className="rounded-full border border-slate-700 px-3 py-1 text-sm text-slate-300 transition hover:border-cyan-300 hover:text-white" aria-label="Close space gallery viewer">Close</button></div><div className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3"><p className="text-[10px] uppercase tracking-widest text-cyan-300">Type</p><p className="mt-1 text-sm text-white">{selectedSpaceObject.type}</p></div><div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3"><p className="text-[10px] uppercase tracking-widest text-cyan-300">Distance</p><p className="mt-1 text-sm text-white">{selectedSpaceObject.distance}</p></div></div><div><p className="text-[10px] uppercase tracking-widest text-fuchsia-300">Description</p><p className="mt-2 font-sans text-sm leading-relaxed text-slate-300">{selectedSpaceObject.desc}</p></div><div className="border-t border-slate-800 pt-4"><p className="text-[10px] uppercase tracking-widest text-amber-300">Why it is mind-blowing</p><p className="mt-2 font-sans text-sm leading-relaxed text-slate-300">{selectedSpaceObject.why}</p></div><p className="text-[11px] leading-relaxed text-slate-500">Image attribution: {selectedSpaceObject.source}. Public-domain or openly licensed reference image URL supplied for this exhibit.</p></div></div></div></div>}
          </>
        )}

        {/* PAGE TAB 6: SPACE MISSIONS */}
        {activeTab === 'missions' && (
          <section className="space-y-8 font-mono"><div className="max-w-2xl space-y-3"><span className="text-xs tracking-widest text-amber-300">HUMANITY’S COSMIC ARCHIVE</span><h2 className="text-3xl font-black text-white">MISSIONS BEYOND THE HORIZON</h2><p className="font-sans text-sm leading-relaxed text-slate-400">A concise field guide to the missions that changed what we know—and what we dare to ask next.</p></div><div className="grid gap-5 md:grid-cols-2">{SPACE_MISSIONS.map((mission) => <button type="button" key={mission.id} onClick={() => setSelectedMission(mission)} className="group relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 text-left backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-cyan-400/60 hover:shadow-[0_0_35px_rgba(34,211,238,.12),0_0_45px_rgba(168,85,247,.1)]"><div className="relative h-44 overflow-hidden bg-slate-950"><img src={mission.imageUrl} alt={`${mission.name} mission — ${mission.source}`} className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-100" loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = 'https://images-assets.nasa.gov/image/PIA17011/PIA17011~orig.jpg'; }} /><div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" /><span className="absolute left-5 top-4 text-5xl font-black text-cyan-300/70">{mission.number}</span><span className="absolute bottom-4 right-4 rounded-full border border-cyan-300/30 bg-slate-950/75 px-3 py-1 text-[10px] uppercase tracking-widest text-cyan-200">{mission.status}</span></div><div className="space-y-3 p-5"><div><h3 className="text-xl font-bold text-white">{mission.name}</h3><p className="mt-1 text-[11px] uppercase tracking-widest text-cyan-300">{mission.era} · {mission.agency}</p></div><p className="text-sm font-bold text-slate-200">{mission.goal}</p><p className="font-sans text-sm leading-relaxed text-slate-400">{mission.achievement}</p><p className="text-[11px] text-fuchsia-300">Source: {mission.source}</p></div></button>)}</div>{selectedMission && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="mission-title" onClick={() => setSelectedMission(null)}><div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-cyan-300/30 bg-slate-950/95 shadow-[0_0_80px_rgba(34,211,238,.12)]" onClick={(event) => event.stopPropagation()}><div className="grid md:grid-cols-2"><div className="relative min-h-72 bg-slate-900"><img src={selectedMission.imageUrl} alt={`${selectedMission.name} — ${selectedMission.source}`} className="h-full min-h-72 w-full object-cover" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = 'https://images-assets.nasa.gov/image/PIA17011/PIA17011~orig.jpg'; }} /><span className="absolute left-4 top-4 rounded-full border border-cyan-300/40 bg-slate-950/80 px-3 py-1 text-[10px] uppercase tracking-widest text-cyan-200">Source: {selectedMission.source}</span></div><div className="space-y-5 p-6 sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] uppercase tracking-[0.24em] text-fuchsia-300">Mission dossier · {selectedMission.number}</p><h2 id="mission-title" className="mt-2 text-3xl font-black text-white">{selectedMission.name}</h2></div><button type="button" onClick={() => setSelectedMission(null)} className="rounded-full border border-slate-700 px-3 py-1 text-sm text-slate-300 transition hover:border-cyan-300 hover:text-white">Close</button></div><div className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3"><p className="text-[10px] uppercase tracking-widest text-cyan-300">Status</p><p className="mt-1 text-sm text-white">{selectedMission.status}</p></div><div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3"><p className="text-[10px] uppercase tracking-widest text-cyan-300">Objective</p><p className="mt-1 text-sm text-white">{selectedMission.goal}</p></div></div><div><p className="text-[10px] uppercase tracking-widest text-cyan-300">Why it matters</p><p className="mt-2 font-sans text-sm leading-relaxed text-slate-300">{selectedMission.why}</p></div><p className="border-t border-slate-800 pt-4 text-xs text-slate-400">{selectedMission.era} · {selectedMission.agency}</p></div></div></div></div>}</section>
        )}

        {/* PAGE TAB 7: COSMIC SCALE */}
        {activeTab === 'scale' && (
          <div className="max-w-3xl mx-auto space-y-8 font-mono">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black text-slate-100 uppercase">🌌 COSMIC SCALE EXPLORER</h2>
              <p className="text-xs text-slate-400 font-sans">Step outward from human scale to the edge of the observable universe.</p>
            </div>

            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 text-center space-y-6">
              <div className="text-6xl my-4">{COSMIC_SCALE_STEPS[scaleStep].visual}</div>
              <div>
                <span className="text-xs text-cyan-400 font-bold uppercase tracking-widest block">LEVEL {scaleStep + 1} OF 6</span>
                <h3 className="text-2xl font-extrabold text-slate-100">{COSMIC_SCALE_STEPS[scaleStep].level}</h3>
                <span className="text-sm font-bold text-amber-300 block mt-1">Scale: {COSMIC_SCALE_STEPS[scaleStep].scale}</span>
              </div>
              <p className="text-xs text-slate-300 max-w-md mx-auto font-sans leading-relaxed">
                {COSMIC_SCALE_STEPS[scaleStep].desc}
              </p>

              {/* Step Navigation */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                <button
                  disabled={scaleStep === 0}
                  onClick={() => setScaleStep((p) => p - 1)}
                  className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 disabled:opacity-40 hover:bg-slate-900"
                >
                  ← Zoom In
                </button>
                <div className="flex gap-1.5">
                  {COSMIC_SCALE_STEPS.map((_, i) => (
                    <div
                      key={i}
                      className={`h-2 w-2 rounded-full ${scaleStep === i ? 'bg-cyan-400' : 'bg-slate-800'}`}
                    />
                  ))}
                </div>
                <button
                  disabled={scaleStep === COSMIC_SCALE_STEPS.length - 1}
                  onClick={() => setScaleStep((p) => p + 1)}
                  className="px-4 py-2 rounded-xl bg-cyan-500 text-black font-bold text-xs disabled:opacity-40 hover:bg-cyan-400"
                >
                  Zoom Out →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PAGE TAB 6: SOUNDS OF THE COSMOS */}
        {activeTab === 'ai' && (
          <section className="mx-auto max-w-5xl space-y-6 font-mono">
            <div className="space-y-3"><span className="text-xs tracking-[0.28em] text-cyan-300">NASA AUDIO & FREQUENCY LAB</span><h2 className="text-3xl font-black uppercase tracking-tight text-white sm:text-5xl">COSMOS SOUNDS</h2><p className="max-w-2xl font-sans text-sm leading-relaxed text-slate-400">Acoustic archetypes of the universe: electromagnetic emissions, plasma oscillations, and gravitational pressure waves translated into human-audible sound.</p></div>
            <p className="rounded-xl border border-amber-300/15 bg-amber-300/5 px-4 py-3 font-sans text-xs leading-relaxed text-slate-400">Sound waves cannot travel through the vacuum of space. These frequencies come from space-probe data and are translated through sonification.</p><div className="my-5 flex flex-wrap justify-center gap-2.5"><button type="button" onClick={() => { setActiveTrack(COSMIC_TRACKS.find((track) => track.id === 'sun')!); void startCosmicAudio(COSMIC_TRACKS.find((track) => track.id === 'sun')!); }} className="rounded-xl border border-cyan-400/30 bg-cyan-950/30 px-3 py-2 text-xs text-cyan-100 transition hover:border-cyan-300 hover:bg-cyan-400/15">Sun Rumble</button><button type="button" onClick={() => { const track = COSMIC_TRACKS.find((item) => item.id === 'perseus')!; setActiveTrack(track); void startCosmicAudio(track); }} className="rounded-xl border border-cyan-400/30 bg-cyan-950/30 px-3 py-2 text-xs text-cyan-100 transition hover:border-cyan-300 hover:bg-cyan-400/15">Perseus Black Hole</button><button type="button" onClick={() => { const track = COSMIC_TRACKS.find((item) => item.id === 'saturn')!; setActiveTrack(track); void startCosmicAudio(track); }} className="rounded-xl border border-cyan-400/30 bg-cyan-950/30 px-3 py-2 text-xs text-cyan-100 transition hover:border-cyan-300 hover:bg-cyan-400/15">Saturn SKR</button><button type="button" onClick={() => { const track = COSMIC_TRACKS.find((item) => item.id === 'pulsar')!; setActiveTrack(track); void startCosmicAudio(track); }} className="rounded-xl border border-cyan-400/30 bg-cyan-950/30 px-3 py-2 text-xs text-cyan-100 transition hover:border-cyan-300 hover:bg-cyan-400/15">Pulsar (716 Hz)</button><button type="button" onClick={() => { const track = COSMIC_TRACKS.find((item) => item.id === 'earth')!; setActiveTrack(track); void startCosmicAudio(track); }} className="rounded-xl border border-cyan-400/30 bg-cyan-950/30 px-3 py-2 text-xs text-cyan-100 transition hover:border-cyan-300 hover:bg-cyan-400/15">Earth Whistler</button><button type="button" onClick={() => { const track = COSMIC_TRACKS.find((item) => item.id === 'jupiter')!; setActiveTrack(track); void startCosmicAudio(track); }} className="rounded-xl border border-cyan-400/30 bg-cyan-950/30 px-3 py-2 text-xs text-cyan-100 transition hover:border-cyan-300 hover:bg-cyan-400/15">Jupiter Auroras</button></div><div className="overflow-hidden rounded-3xl border border-cyan-400/20 bg-slate-950/60 shadow-[0_0_80px_rgba(34,211,238,0.08)] backdrop-blur-xl">
              <div className="grid gap-0 lg:grid-cols-[1fr_300px]">
                <div className="space-y-5 p-5 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] uppercase tracking-[0.24em] text-cyan-300">NOW TRANSMITTING</p><h3 className="mt-2 text-xl font-bold text-white">{activeTrack.name}</h3><p className="mt-1 text-xs text-slate-400">{activeTrack.source} · {activeTrack.distance}</p></div><Radio className="h-7 w-7 animate-pulse text-cyan-300" /></div>
                  <div className="relative overflow-hidden rounded-2xl border border-cyan-300/20 bg-black/40"><canvas ref={visualizerRef} className="h-36 w-full" aria-label="Animated cosmic audio frequency visualizer" /><div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-cyan-300/10" /></div>
                  <div className="flex flex-wrap items-center gap-2"><button type="button" onClick={toggleCosmicAudio} aria-label={isAudioPlaying ? 'Pause cosmic audio' : 'Play cosmic audio'} className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-white">{isAudioPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {isAudioPlaying ? 'Pause signal' : 'Play signal'}</button><button type="button" onClick={stopCosmicAudio} aria-label="Stop cosmic audio" className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-3 py-2.5 text-xs font-bold text-slate-200 transition hover:border-cyan-300 hover:text-cyan-200">Stop</button><button type="button" onClick={restartCosmicAudio} aria-label="Restart cosmic audio" className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-3 py-2.5 text-xs font-bold text-slate-200 transition hover:border-fuchsia-300 hover:text-fuchsia-200"><RotateCcw className="h-3.5 w-3.5" /> Restart</button><label className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-slate-400"><Sliders className="h-3.5 w-3.5" /> Volume<input aria-label="Cosmic audio volume" type="range" min="0" max="1" step="0.01" value={audioVolume} onChange={(event) => { const volume = Number(event.target.value); setAudioVolume(volume); if (masterGainRef.current) masterGainRef.current.gain.value = volume; }} className="accent-cyan-300" /></label></div>
                  <div className="grid gap-4 border-t border-slate-800/80 pt-5 sm:grid-cols-2"><div><p className="text-[10px] uppercase tracking-widest text-fuchsia-300">How it was captured</p><p className="mt-2 font-sans text-xs leading-relaxed text-slate-300">{activeTrack.captured}</p></div><div><p className="text-[10px] uppercase tracking-widest text-cyan-300">What you are hearing</p><p className="mt-2 font-sans text-xs leading-relaxed text-slate-300">{activeTrack.hearing}</p></div></div>
                </div>
                <aside className="border-t border-slate-800 bg-slate-900/30 p-4 lg:border-l lg:border-t-0"><p className="mb-3 text-[10px] uppercase tracking-[0.22em] text-slate-500">Select a transmission</p><div className="space-y-2">{COSMIC_TRACKS.map((track) => <button type="button" key={track.id} onClick={() => selectCosmicTrack(track)} className={`w-full rounded-xl border p-3 text-left transition ${activeTrack.id === track.id ? 'border-cyan-300/70 bg-cyan-400/10' : 'border-slate-800 bg-slate-950/30 hover:border-slate-600'}`}><span className="block text-xs font-bold text-slate-100">{track.name}</span><span className="mt-1 block text-[10px] text-slate-500">{track.source}</span></button>)}</div></aside>
              </div>
              <div className="border-t border-slate-800/80 bg-slate-950/40 px-5 py-4 sm:px-8"><p className="text-[10px] uppercase tracking-widest text-amber-300">The cosmic context</p><p className="mt-1 font-sans text-xs leading-relaxed text-slate-300">{activeTrack.description}</p></div>
            </div>
          </section>
        )}

        {/* PAGE TAB 7: NOVUS ECOSYSTEM SECTION */}
        {activeTab === 'novus' && (
          <div className="space-y-8 font-mono">
            <div className="text-center space-y-3 max-w-2xl mx-auto">
              <span className="text-xs text-cyan-400 font-bold tracking-widest uppercase">THE NOVUS ECOSYSTEM</span>
              <h2 className="text-3xl font-black text-slate-100">EXPERIMENTAL TECHNOLOGY PRODUCTS</h2>
              <p className="text-xs text-slate-400 font-sans leading-relaxed">
                NOVUS is an umbrella initiative bringing forward experimental, high-impact digital applications.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {/* Verifi.ai Card */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-4 hover:border-cyan-500/50 transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-6 w-6 text-emerald-400" />
                    <h3 className="text-lg font-bold text-slate-100">Verifi.ai</h3>
                  </div>
                  <span className="text-[10px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-800">
                    LIVE PRODUCT
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-sans leading-relaxed">
                  Know before you trust. Next-generation cybersecurity and digital safety intelligence platform.
                </p>
                <a
                  href="https://v0-novus-verifi-ai.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs text-cyan-400 hover:text-cyan-300 font-bold"
                >
                  <span>Visit Verifi.ai</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* AstraNOVA Card */}
              <div className="bg-slate-900/40 border border-cyan-500/50 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="h-6 w-6 text-cyan-400" />
                    <h3 className="text-lg font-bold text-slate-100">AstraNOVA</h3>
                  </div>
                  <span className="text-[10px] bg-cyan-950 text-cyan-400 px-2 py-0.5 rounded border border-cyan-800">
                    CURRENT VIEW
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-sans leading-relaxed">
                  Explore. Understand. Imagine the Universe. Interactive astronomy education for the next generation.
                </p>
              </div>

              {/* Coming Soon: AI / Intelligence */}
              <div className="bg-gradient-to-br from-fuchsia-950/30 to-slate-900/40 border border-fuchsia-500/25 rounded-2xl p-6 space-y-4 hover:border-fuchsia-400/60 transition-all">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Brain className="h-6 w-6 text-fuchsia-300" />
                    <h3 className="text-lg font-bold text-slate-100">COSMOS SOUNDS</h3>
                  </div>
                  <span className="text-[10px] bg-fuchsia-950/80 text-fuchsia-300 px-2 py-0.5 rounded border border-fuchsia-800/70 whitespace-nowrap">
                    COMING SOON
                  </span>
                  </div>
                  <div className="flex items-center gap-3 rounded-xl border border-fuchsia-400/20 bg-fuchsia-950/20 px-4 py-3">
                    <span className="text-3xl font-black tracking-[0.35em] text-fuchsia-200 animate-pulse drop-shadow-[0_0_14px_rgba(232,121,249,0.9)]">???</span>
                    <span className="text-[10px] uppercase tracking-widest text-fuchsia-300/80">Signal forming</span>
                  </div>
                  <p className="text-xs text-slate-300 font-sans leading-relaxed">
                    Intelligent systems designed to help people think deeper, create faster, and navigate what comes next.
                  </p>
              </div>

              {/* Coming Soon: Interactive / Game Technology */}
              <div className="bg-gradient-to-br from-indigo-950/35 to-slate-900/40 border border-indigo-500/25 rounded-2xl p-6 space-y-4 hover:border-indigo-400/60 transition-all">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Play className="h-6 w-6 text-indigo-300" />
                    <h3 className="text-lg font-bold text-slate-100">Interactive / Game Technology</h3>
                  </div>
                  <span className="text-[10px] bg-indigo-950/80 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800/70 whitespace-nowrap">
                    COMING SOON
                  </span>
                  </div>
                  <div className="flex items-center gap-3 rounded-xl border border-indigo-300/20 bg-indigo-950/25 px-4 py-3">
                    <span className="text-3xl font-black tracking-[0.35em] text-indigo-100 animate-pulse drop-shadow-[0_0_14px_rgba(129,140,248,0.95)]">???</span>
                    <span className="text-[10px] uppercase tracking-widest text-indigo-300/80">World loading</span>
                  </div>
                  <p className="text-xs text-slate-300 font-sans leading-relaxed">
                    Immersive experiences where playful interaction, simulation, and meaningful discovery meet.
                  </p>
              </div>

              {/* NOVUS Labs */}
              <div className="bg-gradient-to-br from-amber-950/25 to-slate-900/40 border border-amber-500/25 rounded-2xl p-6 space-y-4 hover:border-amber-400/60 transition-all">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-6 w-6 text-amber-300" />
                    <h3 className="text-lg font-bold text-slate-100">NOVUS Labs</h3>
                  </div>
                  <span className="text-[10px] bg-amber-950/80 text-amber-300 px-2 py-0.5 rounded border border-amber-800/70 whitespace-nowrap">
                    EXPERIMENTAL
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-sans leading-relaxed">
                  A living space for bold experiments, prototypes, and ideas that are still becoming.
                </p>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* 4. FOOTER WITH LIVE IST TIME */}
      <footer className="relative z-20 border-t border-slate-800/80 bg-slate-950/90 py-6 px-6 font-mono text-xs text-slate-400 flex flex-col md:flex-row items-center justify-between gap-4 mt-12">
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold">
            N
          </div>
          <div><span className="block">AstraNOVA — A NOVUS Ecosystem Project</span><span className="mt-1 block text-[10px] text-slate-500">This is a personal project built for educational exploration under the NOVUS ecosystem.</span></div>
        </div>

        {/* Live IST Clock Display */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-[11px] text-cyan-300">
          <Clock className="h-3.5 w-3.5 text-cyan-400" />
          <span>IST: {istTimeStr || 'Loading Indian Standard Time...'}</span>
        </div>

        <div className="flex items-center gap-4 text-[11px]">
          <a
            href="https://v0-novus-verifi-ai.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-cyan-400 transition-colors flex items-center gap-1"
          >
            <span>Verifi.ai</span>
            <ExternalLink className="h-3 w-3" />
          </a>
          <span>Built and maintained by Ankush Pal. All rights reserved. © 2026.</span>
        </div>
      </footer>

    </div>
  );
}

