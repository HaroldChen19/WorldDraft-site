window.WORLD_DRAFT = {
  "cases": [
    {
      "id": "A01",
      "title": "Urban intersection",
      "category": "Multi-Entity Orchestration",
      "target_prompt": "Photorealistic urban intersection. The car initially in the inner incoming lane at the bottom of the frame, which turns left, has emerald-green bodywork. The left-turning car initially entering from the right has cobalt-blue bodywork. The left-turning car initially entering from the top has brick-red bodywork. The left-turning car initially entering from the left has golden-yellow bodywork. The four straight-driving cars, one approaching from each side, all have medium-gray bodywork. Use painted-metal bodies, glass windows and rubber tires, green tree foliage, dark charcoal asphalt, white road markings and concrete sidewalks, with soft neutral illumination and realistic shading.",
      "highlight_phrases": [
        "emerald-green",
        "cobalt-blue",
        "brick-red",
        "golden-yellow",
        "medium-gray",
        "painted-metal"
      ]
    },
    {
      "id": "B05",
      "title": "Excavator loading",
      "category": "Multi-Stage Dynamics",
      "target_prompt": "Photorealistic yellow excavator and deep orange dump truck on warm brown granular soil. The excavator bucket has cobalt-blue outer side panels with a broad diagonal ivory stripe on each side. The vehicles have painted steel bodywork, black rubber tires and bare metal mechanisms. Soft neutral illumination and realistic shading.",
      "highlight_phrases": [
        "yellow excavator",
        "deep orange",
        "cobalt-blue",
        "ivory stripe",
        "painted steel"
      ]
    },
    {
      "id": "C05",
      "title": "Warehouse forklift",
      "category": "Occlusion & Reappearance",
      "target_prompt": "Photorealistic yellow forklift with a broad navy-blue horizontal band around its rear counterweight and a light gray overhead canopy. The forklift has painted metal bodywork and black rubber tires. The warehouse shelving frames are blue, the cartons are kraft-brown corrugated cardboard, the pallets are wood and the floor is concrete. Soft neutral illumination and realistic shading.",
      "highlight_phrases": [
        "yellow forklift",
        "navy-blue horizontal band",
        "light gray",
        "blue",
        "kraft-brown corrugated cardboard"
      ]
    },
    {
      "id": "D06",
      "title": "Interior camera move",
      "category": "Camera Motion",
      "target_prompt": "Photorealistic house interior. The rectangular artwork above the sideboard has a navy-blue face with one broad ochre-yellow vertical stripe on the left third when viewed facing the artwork. Thin light-gray horizontal relief bars cross the artwork. Every dining chair has teal upholstered seats and backs with charcoal legs. The dining tabletop is walnut brown. The floor is honey-brown oak, the walls are warm off-white and the window frames are dark gray. The artwork has a matte painted surface and the upholstery has woven fabric texture. Soft neutral illumination and realistic shading.",
      "highlight_phrases": [
        "navy-blue",
        "ochre-yellow",
        "teal upholstered",
        "walnut brown",
        "woven fabric texture"
      ]
    },
    {
      "id": "E03",
      "title": "Umbrella opening",
      "category": "Non-Rigid Deformation",
      "target_prompt": "Photorealistic umbrella with an egg-yolk-yellow fabric canopy and one broad navy-blue band near its outer hem, leaving a narrow yellow edge. The ribs and shaft are silver gray and the handle is black. The canopy has tightly woven polyester texture, the ribs have stainless-steel surfaces and the handle has a matte polymer finish. Soft neutral illumination and realistic shading.",
      "highlight_phrases": [
        "egg-yolk-yellow",
        "navy-blue band",
        "silver gray",
        "woven polyester",
        "stainless-steel"
      ]
    },
    {
      "id": "F03",
      "title": "Marble and domino wave",
      "category": "Hybrid Interactions",
      "target_prompt": "Photorealistic tabletop domino apparatus. The parallel rows of small field dominoes alternate red and deep blue, starting with red in the row nearest the camera in the opening view. Each small field domino has a broad ivory band around its middle. The taller distributor dominoes and corner connectors are ivory. The trigger marble is cobalt-blue polished glass, and the launch ramp and raised field platform are light wood brown with satin wood grain. The dominoes have smooth plastic surfaces. Soft neutral illumination and realistic shading.",
      "highlight_phrases": [
        "red and deep blue",
        "ivory band",
        "cobalt-blue polished glass",
        "light wood brown",
        "smooth plastic"
      ]
    }
  ],
  "cells": [
    "P0_AN",
    "P0_AA",
    "P0_AC",
    "P1_AN",
    "P1_AA",
    "P1_AC",
    "P2_AN",
    "P2_AA",
    "P2_AC"
  ],
  "models": [
    {
      "id": "lynnreal",
      "name": "LynnReal-Omni 1.0"
    },
    {
      "id": "seedance",
      "name": "Seedance 2.5"
    },
    {
      "id": "minimax",
      "name": "MiniMax-H3"
    },
    {
      "id": "wan3",
      "name": "Wan 3.0"
    },
    {
      "id": "bernini",
      "name": "Bernini-R"
    },
    {
      "id": "solar",
      "name": "SolarRenderer"
    },
    {
      "id": "wan22",
      "name": "Wan2.2-VACE"
    },
    {
      "id": "c2r",
      "name": "C2R"
    },
    {
      "id": "vino",
      "name": "VINO"
    },
    {
      "id": "univideo",
      "name": "UniVideo"
    },
    {
      "id": "omniweaving",
      "name": "OmniWeaving"
    },
    {
      "id": "wan21",
      "name": "Wan2.1-VACE"
    }
  ],
  "leaderboard": [
    {
      "id": "gwm-elysium-v1",
      "name": "GWM-Elysium-v1",
      "size": "33B",
      "type": "Open-weight",
      "preservation": 66.02,
      "realization": 78.4,
      "quality": 66.21,
      "persistence": 71.3,
      "structure": 6.47,
      "appearance": 0.21,
      "binding": -0.28,
      "adherence": 77.31,
      "retention": 70.06,
      "penalty": 3.15,
      "leakage": 28.64,
      "rendering": 69.92,
      "granularity": 51.07,
      "robustness": 78.9,
      "overall": 67.45
    },
    {
      "id": "lynnreal2",
      "name": "LynnReal-Omni 2.0",
      "size": "32B",
      "type": "Open-weight",
      "preservation": 52.75,
      "realization": 82.64,
      "quality": 61.9,
      "persistence": 78.44,
      "structure": 5.27,
      "appearance": 0.51,
      "binding": -0.52,
      "adherence": 81.21,
      "retention": 78.38,
      "penalty": 3.54,
      "leakage": 18.77,
      "rendering": 66.02,
      "overall": 66.81
    },
    {
      "id": "lynnreal",
      "name": "LynnReal-Omni 1.0",
      "size": "32B",
      "type": "Open-weight",
      "preservation": 60.52,
      "realization": 75.51,
      "quality": 65.48,
      "persistence": 68.41,
      "structure": 7.26,
      "appearance": -3.62,
      "binding": -5.28,
      "adherence": 75.32,
      "retention": 68.05,
      "penalty": 2.26,
      "leakage": 30.54,
      "rendering": 66.1,
      "overall": 64.89
    },
    {
      "id": "seedance",
      "name": "Seedance 2.5",
      "size": "-",
      "type": "Commercial",
      "preservation": 58.66,
      "realization": 75.55,
      "quality": 63.1,
      "persistence": 69.2,
      "structure": 10.88,
      "appearance": 2.51,
      "binding": 3.21,
      "adherence": 76.6,
      "retention": 69.53,
      "penalty": 1.97,
      "leakage": 41.57,
      "rendering": 65.26,
      "overall": 64.73
    },
    {
      "id": "minimax",
      "name": "MiniMax-H3",
      "size": "33B",
      "type": "Open-weight",
      "preservation": 50.7,
      "realization": 76.38,
      "quality": 64.06,
      "persistence": 70.32,
      "structure": 8.01,
      "appearance": -0.89,
      "binding": -1.93,
      "adherence": 76.41,
      "retention": 70.8,
      "penalty": 0.74,
      "leakage": 28.64,
      "rendering": 62.09,
      "overall": 63.63
    },
    {
      "id": "wan3",
      "name": "Wan 3.0",
      "size": "-",
      "type": "Commercial",
      "preservation": 44.37,
      "realization": 80.4,
      "quality": 66.92,
      "persistence": 75.41,
      "structure": -0.35,
      "appearance": -0.58,
      "binding": -0.16,
      "adherence": 79.82,
      "retention": 74.18,
      "penalty": 0.53,
      "leakage": 27.39,
      "rendering": 61.06,
      "overall": 63.36
    },
    {
      "id": "bernini",
      "name": "Bernini-R",
      "size": "14B",
      "type": "Open-weight",
      "preservation": 61.81,
      "realization": 72.41,
      "quality": 63.88,
      "persistence": 64.8,
      "structure": 8.45,
      "appearance": -3.33,
      "binding": -3.51,
      "adherence": 71.17,
      "retention": 62.53,
      "penalty": 2.93,
      "leakage": 43.16,
      "rendering": 64.86,
      "overall": 62.97
    },
    {
      "id": "solar",
      "name": "SolarRenderer",
      "size": "33B",
      "type": "Open-weight",
      "preservation": 63.28,
      "realization": 69.97,
      "quality": 62.48,
      "persistence": 61.68,
      "structure": 12.25,
      "appearance": -1.49,
      "binding": -2.02,
      "adherence": 69.43,
      "retention": 60.17,
      "penalty": 4.27,
      "leakage": 40.37,
      "rendering": 63.83,
      "overall": 62.59
    },
    {
      "id": "wan22",
      "name": "Wan2.2-VACE",
      "size": "14B",
      "type": "Open-weight",
      "preservation": 60.52,
      "realization": 70.25,
      "quality": 64.11,
      "persistence": 62.09,
      "structure": 11.48,
      "appearance": -2.37,
      "binding": -4.74,
      "adherence": 68.8,
      "retention": 59.18,
      "penalty": 3.14,
      "leakage": 33.6,
      "rendering": 63.1,
      "overall": 62.43
    },
    {
      "id": "c2r",
      "name": "C2R",
      "size": "14B",
      "type": "Open-weight",
      "preservation": 53.05,
      "realization": 71.14,
      "quality": 65.14,
      "persistence": 64.96,
      "structure": 15.98,
      "appearance": -2.75,
      "binding": -5.65,
      "adherence": 69.95,
      "retention": 63.11,
      "penalty": 4.45,
      "leakage": 43.03,
      "overall": 61.1
    },
    {
      "id": "pixrenderer",
      "name": "PixRenderer",
      "size": "5B",
      "type": "Open-weight",
      "preservation": 60.22,
      "realization": 63.84,
      "quality": 61.05,
      "persistence": 54.5,
      "overall": 60.38,
      "author_reported_source": "https://arxiv.org/html/2612.41443#S5.SS2.tab1"
    },
    {
      "id": "vino",
      "name": "VINO",
      "size": "13B",
      "type": "Open-weight",
      "preservation": 52.83,
      "realization": 67.95,
      "quality": 63.43,
      "persistence": 60.38,
      "structure": 15.99,
      "appearance": -2.7,
      "binding": -5.21,
      "adherence": 67.34,
      "retention": 56.75,
      "penalty": 3.57,
      "leakage": 38.26,
      "overall": 59.78
    },
    {
      "id": "univideo",
      "name": "UniVideo",
      "size": "13B",
      "type": "Open-weight",
      "preservation": 53.34,
      "realization": 67.31,
      "quality": 63.01,
      "persistence": 59.1,
      "structure": 15.61,
      "appearance": -4.24,
      "binding": -7.43,
      "adherence": 63.39,
      "retention": 51.78,
      "penalty": 6.02,
      "leakage": 52.24,
      "overall": 57.82
    },
    {
      "id": "omniweaving",
      "name": "OmniWeaving",
      "size": "8.3B",
      "type": "Open-weight",
      "preservation": 61.61,
      "realization": 66.37,
      "quality": 62.02,
      "persistence": 58.01,
      "structure": 12.75,
      "appearance": -14.47,
      "binding": -15.95,
      "adherence": 58.13,
      "retention": 47.68,
      "penalty": 10.63,
      "leakage": 50.97,
      "rendering": 61.18,
      "overall": 57.62
    },
    {
      "id": "wan21",
      "name": "Wan2.1-VACE",
      "size": "14B",
      "type": "Open-weight",
      "preservation": 60.97,
      "realization": 60.86,
      "quality": 60.78,
      "persistence": 51.68,
      "structure": 18.82,
      "appearance": -2.89,
      "binding": -2.68,
      "adherence": 60.93,
      "retention": 50.37,
      "penalty": 8.05,
      "leakage": 64.17,
      "overall": 56.89
    }
  ]
};
