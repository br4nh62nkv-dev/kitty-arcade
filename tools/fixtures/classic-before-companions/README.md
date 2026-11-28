# Released Parade and Maze Cat simulations

These game.js copies are exact source from published main `74d75c7ab07f93926215617ed413ece4e627d0aa`. They are test fixtures and are never deployed. `test_classic_companions_model.cjs` runs the published/current versions in separate seeded VMs with the new optional integration present, then compares gameplay, score events, rewards and stored keys over 2,400 frames per original variant (7,200 frames total). It also verifies end-of-round writes, including Maze Cat's original unsuffixed score key. Rendering is intentionally excluded because this phase adds optional party artwork and polishes neon walls.

Do not regenerate fixtures to match failing behavior.
