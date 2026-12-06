// More photos for the aura and creature pages (world.html doesn't load this file). Picked to fill the moods and
// colours the first set is thin on: charged, clustered and geometric pictures; greens, pinks and violets.
// From Wikimedia Commons (featured and quality images), loaded from Wikimedia at runtime, each with its author and licence.
// tags: calm, charged, glowing, flowing, clustered, geometric (0..1), as in creature-page.js.
(() => {
const T = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/', C = 'https://commons.wikimedia.org/wiki/File:';
const ph = (name, path, page, by, license, tags) => ({name, src: T + path + '/1280px-' + path.split('/').pop(), page: C + page, by, license, tags});
window.MORE_PHOTOS = {
  sky: [
    ph('tornado', '8/86/Evolution_of_a_Tornado.jpg', 'Evolution_of_a_Tornado.jpg', 'JasonWeingart', 'CC BY-SA 4.0', [.1, 1, .1, .5, .3, .3]),
    ph('murmuration', '7/7d/Murmuration_11-2025.jpg', 'Murmuration_11-2025.jpg', 'Skander zarrad', 'CC BY-SA 4.0', [.5, .4, 0, .7, 1, 0]),
    ph('nebula', 'f/f3/Orion_Nebula_-_Hubble_2006_mosaic_18000.jpg', 'Orion_Nebula_-_Hubble_2006_mosaic_18000.jpg',
      'NASA, ESA, M. Robberto (STScI/ESA) and the Hubble Space Telescope Orion Treasury Project Team', 'Public domain', [.5, .4, .8, .7, .6, 0]),
    ph('snowflake', 'd/d7/Snowflake_macro_photography_1.jpg', 'Snowflake_macro_photography_1.jpg', 'Alexey Kljatov', 'CC BY-SA 4.0', [.8, .1, .3, 0, .2, 1])
  ],
  land: [
    ph('breaker', '6/63/Waves_of_Luputhana_02.jpg', 'Waves_of_Luputhana_02.jpg', 'Thomas Fuhrmann', 'CC BY-SA 4.0', [.1, .9, .3, 1, .1, 0]),
    ph('lava', '9/9f/Pahoeoe_fountain_edit2.jpg', 'Pahoeoe_fountain_edit2.jpg', 'J.D. Griggs (USGS)', 'Public domain', [0, 1, .9, .6, .4, 0]),
    ph('tulip field', '0/05/Tulpenfelder-Neuss-Kapellen-01-2016.jpg', 'Tulpenfelder-Neuss-Kapellen-01-2016.jpg', 'Tuxyso', 'CC BY-SA 3.0', [.6, .3, .2, .1, .7, .8]),
    ph('lavender rows', '4/49/Lavender_field_at_La_Seigneurie_de_l%27%C3%8Ele_d%27Orl%C3%A9ans_1.jpg',
      'Lavender_field_at_La_Seigneurie_de_l%27%C3%8Ele_d%27Orl%C3%A9ans_1.jpg', 'Wilfredo Rodríguez (Wilfredor)', 'CC0', [.8, 0, .1, .2, .6, .7]),
    ph('rice terraces', 'd/df/Longsheng_Rice_Terraces_November_2017_014.jpg', 'Longsheng_Rice_Terraces_November_2017_014.jpg', 'King of Hearts', 'CC BY-SA 4.0', [.8, 0, .2, .8, .3, .6]),
    ph('forest path', 'e/ef/D%C3%BClmen%2C_B%C3%B6rnste%2C_Waldweg_--_2015_--_4649.jpg', 'D%C3%BClmen,_B%C3%B6rnste,_Waldweg_--_2015_--_4649.jpg',
      'Dietmar Rabich', 'CC BY-SA 4.0', [.8, .1, .5, .2, .4, .5]),
    ph('pebbles', '0/01/Pebbles_in_Rethymno%27s_beach.jpg', 'Pebbles_in_Rethymno%27s_beach.jpg', 'Quim Gil', 'CC0', [.7, .1, 0, 0, 1, .1]),
    ph('salt mounds', 'd/dd/Piles_of_Salt_Salar_de_Uyuni_Bolivia_Luca_Galuzzi_2006_a.jpg', 'Piles_of_Salt_Salar_de_Uyuni_Bolivia_Luca_Galuzzi_2006_a.jpg',
      'Luca Galuzzi (Lucag), edit by Trialsanderrors', 'CC BY-SA 2.5', [.9, 0, .2, 0, .5, .7]),
    ph('pink lake', 'f/fa/Maharloo_Lake%2C_Iran_ESA23463799.jpeg', 'Maharloo_Lake,_Iran_ESA23463799.jpeg', 'European Space Agency', 'Attribution (ESA)', [.6, .2, .1, .4, .2, .1]),
    ph('amethyst', '2/2c/Amethyst_Quartz_Macro_1.JPG', 'Amethyst_Quartz_Macro_1.JPG', 'Jon Zander (Digon3)', 'CC BY-SA 3.0', [.5, .3, .3, 0, .8, .7])
  ],
  life: [
    ph('flamingos', 'f/f7/Flock_Greater_Flamingos_Pallikaranai_Chennai_Apr22_D72_23279.jpg', 'Flock_Greater_Flamingos_Pallikaranai_Chennai_Apr22_D72_23279.jpg',
      'Timothy A. Gonsalves', 'CC BY-SA 4.0', [.7, .1, .1, .2, .8, .3]),
    ph('coral', '9/9a/Coral_%28Acropora_hemprichii%29%2C_Ras_Katy%2C_Sharm_el-Sheij%2C_Egipto%2C_2022-03-26%2C_DD_108.jpg',
      'Coral_(Acropora_hemprichii),_Ras_Katy,_Sharm_el-Sheij,_Egipto,_2022-03-26,_DD_108.jpg', 'Diego Delso', 'CC BY-SA 4.0', [.6, .1, 0, .3, .9, .3]),
    ph('toadstool', '0/03/Fly_Agaric_mushroom_04.jpg', 'Fly_Agaric_mushroom_04.jpg', 'Tony Wills', 'CC BY-SA 3.0', [.5, .4, .2, 0, .2, .3]),
    ph('fern', '2/24/Lady_fern_at_Myrstigen_trail_1.jpg', 'Lady_fern_at_Myrstigen_trail_1.jpg', 'W.carter', 'CC0', [.6, .2, .2, .5, .5, .8]),
    ph('blossom', '2/22/Cherry_blossoms_%28Somei_Yoshino%29%2C_Nagai_Botanical_Garden%2C_April_2026_-1488.jpg',
      'Cherry_blossoms_(Somei_Yoshino),_Nagai_Botanical_Garden,_April_2026_-1488.jpg', 'Laitche', 'CC BY-SA 4.0', [.9, 0, .3, .3, .5, .2]),
    ph('lotus', 'f/f5/Lotus_flower_%28978659%29.jpg', 'Lotus_flower_(978659).jpg', 'Hong Zhang (jennyzhh2008)', 'CC0', [.9, 0, .6, .4, 0, .7]),
    ph('peacock', '0/05/Paonroue.JPG', 'Paonroue.JPG', 'Jebulon', 'CC BY-SA 3.0', [.2, .7, .4, .2, 1, .9]),
    ph('honeycomb', 'd/d0/Un_d%C3%A9tail_sur_le_plateau_d%27une_ruche_avec_les_alv%C3%A9oles_remplies_de_miel.jpg',
      'Un_d%C3%A9tail_sur_le_plateau_d%27une_ruche_avec_les_alv%C3%A9oles_remplies_de_miel.jpg', 'Skander zarrad', 'CC BY-SA 4.0', [.4, .3, .5, 0, 1, 1]),
    ph('nautilus', 'b/bf/Nautilus_Shell%2C_1927%2C_by_Edward_Weston%2C_edit.jpg', 'Nautilus_Shell,_1927,_by_Edward_Weston,_edit.jpg', 'Edward Weston', 'Public domain', [.8, 0, .2, .7, 0, 1])
  ],
  thing: [
    ph('spiral stairs', '4/4a/Spiral_staircase_in_the_Vatican_Museums_from_bottom_02.jpg', 'Spiral_staircase_in_the_Vatican_Museums_from_bottom_02.jpg',
      'Wilfredo Rodríguez (Wilfredor)', 'CC0', [.6, .2, .4, .5, .3, 1]),
    ph('splash', 'f/f8/2006-02-13_Drop-impact.jpg', '2006-02-13_Drop-impact.jpg', 'Roger McLassus', 'CC BY-SA 3.0', [.1, .9, .2, .8, .3, .2]),
    ph('fishing boat', '3/3e/Fishing_Boat_in_the_Waves.jpg', 'Fishing_Boat_in_the_Waves.jpg', 'Amdadphoto', 'CC BY-SA 4.0', [.2, .8, .1, .9, .1, .1])
  ],
  light: [
    ph('fireworks', 'a/ae/1_singapore_national_day_parade_2011_fireworks.jpg', '1_singapore_national_day_parade_2011_fireworks.jpg', 'chensiyuan', 'CC BY-SA 4.0', [0, .9, 1, .3, .7, .4]),
    ph('rose window', 'b/b9/Laon_Cathedral_East_Window%2C_Picardy%2C_France_-_Diliff.jpg', 'Laon_Cathedral_East_Window,_Picardy,_France_-_Diliff.jpg',
      'Diliff', 'CC BY-SA 3.0', [.6, .2, .9, 0, .5, 1])
  ]
};
})();
