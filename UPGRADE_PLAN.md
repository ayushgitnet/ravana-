# RAVANA V2 upgrade plan

The current game uses Phaser 3 with Arcade Physics, WebGL or Canvas, a fixed logical viewport and separate React menus and HUD. Zustand carries player vitals, objectives and LocalStorage snapshots. `ForestScene` mounts three data-driven areas. `Player` owns movement and input. `Combat` currently owns projectile pooling and Rakshasa attacks. All three stages and both existing save formats remain supported.

## 1. Animation and movement

The old atlas deforms one standing image below the knees. The torso, hands and bow never change pose. The walk loop runs at a fixed frame rate even while accelerating or slowing. Airborne frames ignore vertical velocity and foot contact. The bow projectile originates from the combat update without a draw or release event.

Use a separate frame atlas with authored action poses, a fixed foot anchor, and an animation controller that gives priority to action and story poses. Drive the walk and run cycle by actual distance travelled. Keep air control, coyote time, touch input, hitbox and the programmed traversal distances. Queue bow shots, commit them at the release pose, and add small landing effects. Test pose transitions, release timing and the existing traversal.

## 2. Arrow economy

Keep starting arrows, capacity, rewards, emergency refill and a future divine reserve in one configuration. Migrate old saves with the default stock. Keep inventory with the run, spend only on an actual release and award kills once. Place chests along the current route and provide a repeatable reserve at each shrine. The HUD shows current arrows and capacity. Akshaya Tarkash regenerates a small capped reserve only after a campaign reward unlocks it. Its story unlock belongs to the later Dushana stage.

## 3. Rakshasas

Replace the old graphics with a sprite atlas of humanoid mythological warriors. Keep existing roster IDs so saves still recognize cleared encounters. Give every archetype a movement loop and distinct tells, recovery and defeat poses. Place forest, armoured, Maya, flying, royal and elite foes across the existing three stages. Include a shield opening on armoured foes, distinguish Maya doubles from the real sprite, and allow airborne foes to descend into standard-arrow range. Verify deaths, rewards, difficulty cues and gate clearance.

## Later work

Difficulty modes, new environmental puzzles, the 20-stage campaign, cinematic sequences, companions and later boss encounters follow these first three phases. The current preview still uses its existing chapter structure and story progress.
