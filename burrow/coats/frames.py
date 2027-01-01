# The 31 frames of the game's lemming sheet, in sheet order: (name, POSE, PHI, coat-1 frame file under out/kin)
FRAMES = [("walk_%d" % i, "walk", i / 8, "walkC/w_%d" % i) for i in range(8)]
FRAMES += [("guard", "guard", 0, "sprC/guard"), ("fall", "fall", 0, "sprC/fall"), ("fall2", "fall2", 0, "animC/fall2_0"), ("float", "float", 0, "sprC/float"), ("climb", "climb", 0, "sprC/climb"),
           ("front", "front", 0, "animC/front_0"), ("land", "land", 0, "animC/land_0"), ("wave", "wave", 0, "animC/wave_0")]
FRAMES += [("%s_%d" % (p, i), p, i / 4, "animC/%s_%d" % (p, i)) for p in ("digc", "tunnel", "buildc") for i in range(4)]
FRAMES += [("exit" + c, "exit" + c, 0, "animC/exit%s_0" % c) for c in "ABC"]
NAMES = ["asnow", "smallcap", "longcape", "rusty", "golden", "palebib", "winter", "summer", "brown"]
