# Changelog

The same history Studio shows when you click **Aurillian Studio** at the top left.

## 1.5.1: Import and story checks

- **Import an existing game.** Choose Import in the passage sidebar or press Ctrl+I. Bring in a game folder or a main Twee file, or rebuild an editable project from a published HTML file. Your original files stay where they are.
- **See every choice.** The passage editor now counts and lists choices that live in the scene text, such as ones inside conditions or with a variable destination. Before, it could show 0. Click one to find it in Source.
- **Save with a loop warning open.** An endless-loop warning no longer blocks unrelated edits above it. Studio only refuses a save that adds a passage certain to include itself.
- **Clearer StoryInit import.** The dialog now counts every value it skipped.

Studio’s own history lists Import under 1.5.0, because a separate build with that number had it first.

## 1.5.0: Story checks

- **Catch endless loops.** Studio warns before you play when a widget calls itself, widgets call each other in a loop, or a passage includes itself. Each warning names the line and suggests fixes.
- **Readable preview errors.** SugarCube’s nested “error within widget code” wall becomes one plain warning with the cause and fixes. Long error boxes now stay inside the story column.
- **Import from StoryInit.** Character sheet and Game systems can turn the plain values StoryInit sets into fields. Pick the ones you want. They start hidden, so the game plays the same.

## 1.4.0: Game Systems Designer

- **Build the player.** Open Project → Game systems to create stats, relationships, counted items, abilities and experience tracks.
- **Test progression.** Name milestones and try different values before you save. Players can see their current rank on the character sheet.
- **Connect choices.** Pick a milestone under Availability or choose a reward or cost in Effects. Studio writes the conditions and changes for you.
- **Browse release history.** This changelog opens once per version. Click the Studio name to revisit it anytime.

## 1.3.0: Special Scene Designer

- **Design special scenes.** Create nine reusable layouts including conversations, articles and dossiers. Save templates across projects.
- **Edit PHO.** Open a forum block in Gestation to edit posts, add conditional replies or start a private conversation.

## 1.2.0: World encyclopedia

- **Organize your story.** Link characters, locations, factions and events. Follow relationships, build a timeline and find related passages and variables.

## 1.1.0: Visual scene editor

- **Write in blocks.** Arrange narration, dialogue, images, effects and conditional sections visually. Switch to Source for custom code.

## 1.0.0: Project tools

- **Prepare a game for release.** Create character fields, combine choice conditions, check story links and compare or recover backups.

## 0.6.0: Choice effects

- **Make decisions matter.** Give items, change stats and set flags when a player chooses a branch. Test the results in a draft.

## 0.5.0: Passage editor

- **Write and branch.** Edit scene text, create destinations and try a draft before saving.

## 0.4.0: Story map

- **Follow a route.** Explore connections between scenes and jump from the map into a passage.

## 0.3.0: Variables and presets

- **Test different characters.** Inspect story variables and save combinations of test values for scene jumps.

## 0.2.0: Theme editor

- **Customize the reader.** Preview changes to the reading interface and reuse themes in other projects.

## 0.1.0: First release

- **Play and compile.** Open a Twee story, preview scenes offline and export a standalone HTML game. Gestation is included as a sample.
