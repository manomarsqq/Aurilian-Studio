# Aurillian Studio 1.5.1

Aurillian Studio is an offline Windows editor, playtester and HTML compiler for single-file Aurillian stories written in Twee. It ships with a separate copy of Gestation, its test passages, the Aurillian framework and the SugarCube 2 story format.

## Download

Get **Aurillian-Studio-1.5.1-win64.zip** from the [latest release](https://github.com/manomarsqq/Aurilian-Studio/releases/latest).

## First run

Extract the entire Windows x64 ZIP into a folder you can write to and open **Aurillian Studio.exe**. Keep the executable together with its supporting files. Studio stores settings in your Windows user profile.

Upgrading from an earlier version keeps your recent files, bookmarks, themes and test presets. You can keep an older version's folder alongside the new one.

## What changed

On your first launch of a new version, Studio opens the [changelog](docs/changelog.png). Select a version to see what changed since the preceding release. When upgrading across several releases, look for the **New** markers. Choose **Close**, press Escape or open Game systems to dismiss the changelog for this version. Click **Aurillian Studio** at the top left to open the history again. This preference follows your Windows profile across projects.

## Import an existing game

Choose **Import** in the passage sidebar or press **Ctrl+I**. Pick the game folder, the main Twee file, or a published HTML file if that is all you have. Review the opening passage, framework, warnings and media, then create the copy. Your original files stay where they are.

## Catch endless loops

[Loop warning and preview error](docs/loop-check.png)

Studio warns when a story would loop forever, before you play it. The warning count at the bottom right includes:

- a widget that calls itself with nothing to stop it, such as a call outside any `<<if>>` or inside an `<<if>>` that is always true;
- widgets that call each other in a loop;
- a passage that `<<include>>`s itself, directly or through other passages.

Select the warning count to see where the loop is, with the passage and line, and how to fix it. A self-call inside an `<<if>>` whose condition never changes gets a **Possible infinite recursion** warning. Recursion that stops on its own, like a countdown or a call behind a link, gets no warning.

When a scene does run into a loop, SugarCube's nested `error within widget code` message becomes one readable warning in **Build & preview**, with the same explanation. Long error boxes stay inside the story column.

You can keep editing and saving while a warning is open. Studio only refuses a save that adds a passage certain to include itself.

To try it, open `error-test/janken-error-test.twee` from this repository and choose **Throw rock**.

## Import variables from StoryInit

[Import from StoryInit](docs/storyinit-import.png)

Open **Project → Character sheet** or **Game systems** and choose **Import from StoryInit**. Studio lists the plain numbers, yes/no values and text that StoryInit sets, including passages it `<<include>>`s. Values set directly in StoryInit start ticked. Included passages are grouped and start unticked. Use the filter to find a variable.

Choose **Import** to add the selection as fields, then review them and save. Imported fields are hidden and have no limits, so the game plays the same until you change them. Studio guesses each category from the value and name, for example `$taylorTrust` as a Relationship and `$hasPhone` as a Flag. Values that are computed, conditional or complex are left out.

## Game Systems Designer

[Relationship editor](docs/systems.png) · [Choice costs and rewards](docs/system-effects.png)

Open **Project → Game systems**. Choose a template for a stat, relationship, item, ability, progression track, resource or flag. The designer and **Character sheet** share the same fields and save together. The designer suggests unused variable names. You can type an existing scalar variable to link it, as long as its data type matches. Project variables set by the story take priority over defaults.

### Try a relationship in Gestation

1. Open **Gestation sample → Project → Game systems → Relationship**. Set the display name to Taylor Hebert and enter `taylorTrust` as the variable.
2. Name a milestone **Trusted ally** and set its threshold to **55**. Keep the thresholds in increasing order, within the field limits. The current milestone is the highest one the player has reached at their current value.
3. Drag the preview slider, select a milestone or choose **Try live value**. These controls leave the starting value and running game unchanged.
4. Choose **Save editable copy**. The sample remains intact. Your copy shows visible fields with milestone progress on the player's Stats page. Gestation also keeps its own original stats display.

### Make a choice cost an item and award experience

1. Add **Item**, **Ability** and **Progression**. Keep the default Medkit, First aid and Experience fields. Save the systems.
2. Edit a scene and add a choice. Give it a destination and keep a fallback choice available. Under **Availability → Show only if**, choose **Medkit · Have at least one**.
3. Open **Effects**. Use the **Game systems** list to add **Medkit · Use one**, **First aid · Gain a rank** and **Experience · Gain XP**. Set the XP amount to 30.
4. Select **Test draft** and take the choice. Starting with one medkit, the player should have zero left, the Trained rank and 30 XP. The choice will be hidden on returning to the scene. For a cost of two or more, raise both the requirement and the amount spent.

Inventory counts and ability ranks use nonnegative whole numbers. The existing **Item** effect adds a name to a list like `$inventory`. Use separate variables for counts and lists. Costs and requirements are independent. Limits apply at passage boundaries. Milestones follow the current value, so a rank can fall again. Use a flag for permanent unlocks.

Studio writes standard Aurillian conditions and effects into choices. Changing a milestone threshold or renaming a variable later leaves previously written choices intact. Review those choices when changing your design. Keep a backup before linking existing variables because limits also apply when loading a game. Fields still work without a `menu-stats` passage, but require that passage for the built-in player display.

## Special Scene Designer

[Layout gallery](docs/scene-library.png) · [PHO thread editor](docs/pho-designer.png) · [Text conversation](docs/message-designer.png)

Open a passage and choose **Edit → Visual → Special scene**. To insert at a specific point, use **+** on a block and select **Special scene**. The designer opens over your draft. Select an item in the preview or expand its row on the left. Use the phone and monitor buttons to check the layout at different widths.

### Edit a PHO thread in Gestation

1. In **Gestation sample**, press **Ctrl+K**, search for `ch2-homeroom`, open the scene and choose **Edit**. Find the **PHO forum** block and click **Design**.
2. Switch conversations in the dropdown. Homeroom contains three threads and a private conversation. The designer lists all their posts, including alternatives that depend on player choices.
3. Select a post to change its author, badges, date or ordinary text. Separate badges with `|`. Use **Moderator** to append a reply with the Moderator badge.
4. Choose **Conditional** to add a reply, enter the username and text, then choose a flag such as `$stayedHome`. **If flag is true** requires the Boolean value true. **If flag is false** requires false. Set the flag in Variables or your story before testing.
5. Click **Apply changes**, then **Test draft** to see the project's PHO widgets, actual login, page controls and conditional replies. The layout preview is a sketch showing all alternatives. It never runs the story. **Save editable copy** writes a separate working copy of the sample.

The editor preserves the original thread structure, login, page navigation and outer conditions. It appends replies before page navigation. Computed titles and post bodies containing custom logic stay read-only here. Use **Source** to edit them or restructure existing posts. New posts can be reordered and removed before applying. For a brand new PHO thread or private message, choose the PHO option in **Special scene** and set the login to Guest, a handle or a story variable. These options depend on the project's PHO widgets.

### Create reusable layouts

All projects can insert an online forum, text conversation, email, news article, classified file, social feed, journal, terminal or dossier. These are narrative displays. Use regular Studio choices below the block for player actions, including replies.

1. Choose **Text messages** and replace the example conversation. Enter a sender and time, select Incoming or Outgoing, and pick an accent colour. Add, duplicate, move or delete messages. Set Visibility to hide individual items until a flag matches.
2. **Save as template** keeps a separate copy of the layout, including example text, colours and visibility rules, in `%APPDATA%\Aurillian Studio\special-templates.json`. Pick the saved template from **Special scene** in any project. Check that the new story defines any flags you reuse. Removing a template leaves existing scenes alone.
3. **Insert scene** or **Ctrl+S** applies the layout to the passage draft. Then use **Test draft** and **Save & play** as usual. Reopen the block with **Design**. The generated HTML and conditions travel with the story file. Portable text is treated as literal content. Custom HTML and macros belong in their own blocks. Hand-editing generated markup may leave a block editable only as source.

## Build a story encyclopedia

[World in Gestation](docs/world.png) · [Finding scenes](docs/appearances.png)

Open **World** in the toolbar or press **Ctrl+J**. On a narrow window, look for the open book beside Project. You can also open World while editing a passage. Close it to return to the same draft.

1. Open **Gestation sample** and choose **Taylor Hebert**. Select **Winslow High School** under Relationships to follow the connection, then choose **Back**. The sample has eight editable starting entries. Other projects begin with an empty encyclopedia.
2. Under **Scenes**, enter `ch2-` to narrow results to Arc 2 passages or search the displayed excerpts. Select a result to see the corresponding source line. Pinned scenes appear first. **Variables** lists the linked names. Expand `$taylorTrust` to find where the story reads, checks and changes that value. Source jumps are available from the main window. When World is opened over a passage draft you can still read the references.
3. Choose **New entry**. Select Character, Location, Faction, Ability, Event or Note. Add names, aliases, descriptions and author notes. Separate aliases and variable names with commas. Click **Add relationship**, enter a label such as “Member of”, then select an existing entry. The other entry shows the reverse connection. Renaming an entry preserves links. Deleting an entry also removes its links.
4. Use **Pin current** or choose a passage and click **Add scene** to include an important scene even when the name never appears. Choose **Save entry** or press **Ctrl+S**. **This scene** filters the list to entries with a matching name, alias, pin or linked variable in the selected saved scene.
5. Choose **Timeline** in the category dropdown to see events in story-date order. Events without dates appear last. Use the search field to find names, notes, aliases, linked variables or pinned scene names.

Studio searches the saved story for mentions, with one result per playable scene. A character can be mentioned without appearing. Indirect references, generated text and unsaved draft changes may be missed. Pin important scenes manually. Linking a variable documents its use. For gameplay values use **Project → Character sheet**.

### Where World saves your work

For a story called `my-game.twee`, Studio saves author data beside it in `my-game.twee.aurillian-world.json` when you save your first entry. **Keep that file with the story when moving or backing up a project.** Rename both files together. The bundled sample stores edits in `%APPDATA%\Aurillian Studio\Gestation.aurillian-world.json`. Its first editable story copy gets an independent encyclopedia.

World data stays out of the playable HTML. Anyone who has the JSON file can read your notes. Share just the game and its media with readers. Passage backups contain the story only. Recovery copies the current encyclopedia alongside the recovered story, so keep your own backups of the JSON if you need earlier notes. If Studio detects a conflicting external edit, copy your changes before closing and reopening World.

## Write a scene with visual blocks

[Visual editor in Gestation](docs/visual-editor.png) · [Insert menu](docs/insert-block.png)

1. Open **Gestation sample** from the project menu. Press **Ctrl+K**, search for `ch2-homeroom`, select the scene and choose **Edit**. The **Visual** tab opens first. The two opening paragraphs, conditional passages and the PHO forum are separate cards. Expand **PHO forum** to see its original macros.
2. Click **+** on the first paragraph and choose **Dialogue**. Enter a speaker and their line. Use **Insert block** in the toolbar to add a card at the end. Drag the dotted grip or use the up and down arrows. You can duplicate, collapse or delete individual cards. **Collapse all** gives you an outline.
3. Try a **Stat change** with **Set flag**, `$readForum` and true. Add **Conditional text** below it, choose the same variable and true, then fill out **If true** and **Otherwise**. A stat block runs each time the story reaches it. Use a choice effect for changes that should happen only when someone picks that option.
4. Press **Ctrl+Enter** to play the draft. The original passage stays untouched until you save. Switch back to **Visual** to continue. Saving the bundled sample prompts for a new working folder.
5. For a fresh scene, press **Ctrl+N**, name it and add a **Narrative** paragraph. Select **Add transition** for a single Continue button or **Add choice** for branching. Pick destinations in the right pane. Navigation stays at the end. Extra options, conditions or effects turn a simple Continue button into a choice list.

| Block | What goes into the game |
| --- | --- |
| Narrative | Ordinary passage text with SugarCube formatting |
| Dialogue | A speaker name above the line of dialogue |
| Conditional text | One variable comparison with an optional alternative |
| Stat change | An Aurillian command to update a number, flag, text value or item list |
| Notification | A bordered message in the scene that stays visible |
| Image | A local picture with optional alternative text |
| HTML & macros | Custom source for advanced story logic and layouts |

Use **Browse** to reference a picture already inside the story folder. Studio stores a relative path. Keep the asset beside your exported game in the same folder structure. Images are not embedded in the Twee file.

**Source** edits the scene body directly. **Twee** shows the complete generated passage with its choices and new destinations. The visual editor works with standard story source and needs no separate project format. Blank lines between top-level paragraphs determine how prose is divided when a scene reopens. Complex commands and HTML stay editable as source cards. When Studio cannot identify safe boundaries, it keeps the body together. Custom source can contain executable story code. Review unfamiliar code before testing it.

The block toolbar has undo and redo for the current editing session. Editing the body directly in **Source** rebuilds the cards and resets block history. Choice changes have their own undo button. Use **Project → Backups** for older saved revisions.

## Start with Project

[Gestation overview](docs/overview.png) · [Character sheet](docs/character-sheet.png)

Click **Project** between **Open** and **Themes**. On smaller screens, look for the four-panel icon. **Overview** counts playable story scenes, recognized choice options, fields managed by Studio and available backups. Hover over the story path to see it in full. Open **Quick guide** for a short walkthrough.

### Build a player character

1. Create a **New story** in its own folder. Open **Project → Character sheet** and choose **Use starter fields**. This adds Energy, Perception, Ally trust and a hidden flag for finding a key. You can also use **Add field** to begin with a blank form.
2. Select Energy, set its starting value to 7 and leave the limits at 0 and 10. The variable name is `$energy`. Choose how the player sees it by changing the display name or visibility. Use the arrows to reorder fields within each category. Flags can affect choices while staying hidden on the Stats page.
3. **Save fields** restarts the preview. Open Stats in the game to check the visible fields. **Reset** discards pending edits. On the bundled sample, the first save creates a separate editable copy.
4. Open **First scene → Edit**, select the return choice and choose **Show only if**. Enter `energy`, choose **at least** and enter 3. Click **Add condition**, enter `foundKey` and set the comparison value to true. With **All conditions must match**, the return choice is hidden until the player finds the key. With **Any condition can match**, 7 Energy is enough. Test both with **Test draft**. Keep an unconditional way out in the finished story.
5. Try an effect that decreases Energy by 3. Use **Variables** to test alternate values without changing the story's starting fields. Use **Play from start** for a fresh run.

**Character sheet** stores its definitions and runtime code in one generated `AurillianStudioFields [script]` passage in your story. With no saved fields, an existing game needs no conversion. A count of zero on Gestation means its original character logic is still author-managed. Studio fills missing variables at passage boundaries after initialization. Existing values take priority, and numeric limits apply at passage boundaries, including to values loaded from saves. Changing or removing a variable name leaves existing story references and saved values alone. Review those references before renaming. If the generated script has manual changes, the editor locks it to protect them. The visual sheet appears on `menu-stats` when that passage exists.

### Check a release

Use **Project → Release checks**. Studio checks the saved game with test passages excluded. Expand a category to review warnings, missing links, possible endings, dynamic links and scenes without a known route from the opening. Select a playable result to inspect it on the map. Static checks cannot predict every branch. Test conditional choices, then choose **Export HTML** and play the resulting file independently. Keep external media folders with the export.

## Add effects to a choice

[Visual effects editor](docs/effects.png) · [Observed changes during a test](docs/effects-test.png)

1. Open **Gestation sample**. Press **Ctrl+K**, type `ch2-homeroom` and press Enter. Choose **Edit** and expand the first choice. Click **Effects**. The lightning symbol counts recognized actions on each choice.
2. The first reply sets `$pingedTt` to true and increases `$streetRep` by 5. Change the amount or add a new effect. Switch choices in the right pane to edit their effects separately.
3. Choose **Stat or relationship** to increase, decrease or set a number. Try increasing `$taylorTrust` by 8. For a cost, select **Decrease** and enter a positive amount. If the player needs enough money to make the choice, also set **Enable only if** in the right pane.
4. **Flag** sets true or false. **Text** stores a string. **Item** appends one item name to a list such as `$inventory`, creating the list on first use. Repeated rewards can add duplicates. If your story tracks possession with a yes/no variable such as `$hasPhone`, choose Flag instead.
5. Use the arrows to reorder actions or the bin to remove one. The undo button beside Choices reverses the last structural change until your next edit. Effects run from top to bottom before the result text. Adding effects to a simple page button turns it into a choice.
6. Estimates use the current passage preview when available. **Test draft** starts a fresh run using your current test setup and applied overrides. Pick the choice and continue. The strip below the game compares watched variables with their values at the first rendered passage. This includes changes made by destination logic. Lists show their length. **Refresh test** starts the comparison again.
7. Check the **Twee** tab to inspect the generated commands. Save to retain your edits. The sample creates a working copy on first save.

Studio recognizes literal Aurillian `<<var>>` commands on complete lines at the start of a choice result. It stops at the first unsupported line. Conditional scripts, computed expressions, code interleaved with prose and other advanced logic remain in **Result text & other commands**. The visual editor does not execute that code when estimating effects. Use **Project → Character sheet** to display scalar variables on Stats. Lists and inventory screens use your own story logic.

## Write a scene and connect a branch

[Passage editor](docs/passage-editor.png) · [Testing a new PHO branch](docs/editor-test.png)

1. Select **New story** to start from a template, or open the **Gestation sample** and search for `ch2-homeroom`. Choose **Edit** beside Map. You can also select a card on the map and press **Edit**.
2. Write in the left pane. In **Source**, the bold and italic buttons wrap the selection in SugarCube formatting. Expand a choice on the right to edit its label, destination and result. Drag a numbered badge or use the arrows to reorder choices. **Duplicate** copies a choice and shares its destination. The undo button reverses the most recent addition, removal or move until your next edit.
3. Try **Add choice** and type “Follow a lead from the forum.” Pick a destination by name or click **Create new** and write the linked passage. The editor saves the current scene and any new destinations together. To create a standalone scene, use **+** beside Passages or **Ctrl+N**. Link to it from an existing scene when you want players to reach it.
4. **Show only if** hides a choice when its rule fails. **Enable only if** leaves the choice visible but disabled. Choose a variable, type and comparison. For example, select `$stayedHome`, **equals**, **True / false**, **false**. Leave an unconditional option where a player might otherwise get stuck.
5. **Test draft** or **Ctrl+Enter** opens a separate playable preview using the current test settings. Follow the choice to check its destination. Use **Refresh test** after editing and **Visual** to return. The **Twee** tab shows the generated passages for inspection and copying.
6. **Save & play** or **Ctrl+S** writes to your open story and starts a fresh preview at this scene. For the bundled sample, **Save editable copy** asks for a new folder name, writes a copy of the story and test setup, and switches Studio to that copy. The original bundled story stays unchanged. Export uses the saved story.

The editor handles final standalone choice blocks and simple final page buttons. It handles multiple comparisons joined by all or any. More complex expressions stay under **Keep original conditions**. Dynamic redirects, embedded navigation, HTML, outcomes and advanced macros may appear as source text. Review generated Twee before changing those sections. Existing passage names and tags stay fixed. Special setup passages, scripts, styles, test content and framework definitions remain outside the passage editor.

### Choices that live in the scene text

[Choices in the scene text](docs/choices-in-text.png)

Some choices cannot be edited as forms. Examples are choices inside an `<<if>>`, choices with a variable destination such as `-> $return`, and choices that come from an included passage. The Choices panel counts them and lists them under **In the scene text**. Select one to jump to its line in **Source**. Choices from another passage name that passage. All of them stay exactly as written unless you change the source.

### Backups and recovery

Before replacing a changed file, Studio keeps the previous version in **.aurillian-backups** beside your story. Choose **Project → Backups** and select a revision by time. Review which passage bodies, tags or metadata changed, then choose **Recover a copy** and a new `.twee` filename beside the original. Studio opens the copy with your current theme, presets and bookmarks. The comparison ignores passage order and line endings. Backups contain the main story file only. If a damaged story cannot open, manually copy a timestamped backup to a new `.twee` file in the original directory and open that copy. If an external edit conflicts with your draft, copy the **Twee** tab to a separate file before closing the editor and reloading. Unsaved drafts exist only in the open editor.

## Explore the story map

[Nearby passages](docs/story-map.png) · [Arc 2 overview](docs/map-overview.png)

1. Open **Gestation sample** and choose **Map** beside Preview and Source. Use **Ctrl+K**, type `ch2-morning`, and press Enter. Clicking a playable passage in the sidebar moves the map without restarting the preview.
2. **Nearby** shows incoming links on the left and destinations on the right. Select `ch2-homeroom`. The three PHO choices all lead to `ch2-class`. **Outgoing** lists them separately, including the conditions that depend on staying home and suspecting Taylor. A green connection means at least one link has a condition. Dashed violet lines show included content. The amber card is your selection. **Playing** identifies the running scene.
3. Use **Incoming** to see how other passages get here. Click a line number or choice label for the exact source line. Select the target name to follow it. The left arrow above the map retraces selections within this map session.
4. **Overview** draws all mapped passages, including test content. Use the dropdown to narrow the view to one group, such as Arc 2. Only connections within the group appear on the diagram. The list below still shows links across groups. Drag empty space to pan and scroll to zoom. Use the corner buttons to fit the graph or return to the selection.
5. **Route** traces a shortest chain of literal references from the opening to your selection. It counts included content as a step and shows one representative choice per step. Conditions may be mutually exclusive. Verify a route in Preview before relying on it.
6. **Review** lists missing destinations, possible endings, dynamic targets and story passages without a static route from the opening. Select an entry to explore its connections. Endings can be intentional. Menus, helpers, variable destinations and scripts can reach passages that appear disconnected.
7. **Resume preview** returns to the running game. **Play here** starts a fresh preview at the selected passage using your active test setup and applied variable edits. The map is read-only and refreshes with the project.

The map reads Aurillian page and choice macros, option redirects, inline includes, common SugarCube links, buttons and jumps. It indexes playable passages and ignores script, stylesheet and widget definitions. The scan does not execute conditions or custom code. Multiline macros, generated links and indirect navigation can be missed.

## Test a scene with different characters

[See the Variables panel in Gestation](docs/variables.png)

1. Choose **Gestation sample** in the project menu, then **Variables** in the top bar. Under **Character presets**, choose **PHO · Public debut** and press **Load**. Scroll to the forum in `ch2-homeroom`. Look for Fracture's thread and a private message. **PHO · Anonymous** leaves the second cape unnamed. **PHO · Stayed home** removes the second thread.
2. Load Public debut again. Change `$capeName`, switch off `$bugContact` and set `$lungBeaten` to 1. Press **Apply & replay**. Check the name in the thread, the posts about Lung and the missing message. Text fields such as `$power` offer suggestions from simple comparisons in the source.
3. **Scene** lists direct references in this passage. **All** includes current story variables. **Changed** compares entry values with the end of passage rendering. **Edits** shows the values for the next replay. Search within any list with or without the dollar sign. Expand a name to find likely assignments, checks and other uses. Click a result for the highlighted source line, then **Resume preview** to return. The index is a text search and can miss dynamic code, scripts, indirect references and variables in included passages.
4. **Save as** stores a named copy of the scene, Test setup switch and edits for this project. For a character reached by playing, use **Capture entry** first to copy the passage's incoming values, including progress from earlier choices. It retains pending manual edits. **Load** jumps to the saved scene. Use the trash button to delete a saved preset. Built-in examples are available only in the bundled sample.
5. Applied values run once after story setup on each fresh jump. Following an in-game link allows the story to change them. A passage can overwrite a value, particularly an opening that resets the character. Check the **In game** value when it differs. A fresh jump, reload or replay starts a new run. Apply pending changes before jumping. **Reset** clears overrides and replays the current scene with the current Test setup switch. **Play from start** clears overrides and restarts at the opening.

Studio captures story variables at passage boundaries. It supports booleans, finite numbers and text up to 4,096 characters, with up to 4,096 variables and a combined limit of 262,144 characters. Complex values are read-only. Temporary variables, history, random state and changes made after rendering are outside the snapshot. A preset is a test setup and cannot replace a game save.

Presets, recent files and bookmarks stay in `%APPDATA%\Aurillian Studio\library-15.json`, keyed by project path. Version 1.5 copies the previous library on first use, maps the bundled sample to its new location and shares the theme collection. Moving a story changes its path. Test data never goes into the Twee file or HTML export.

## Try the theme editor

[Desktop preview with styled choices](docs/theme-desktop.png) · [Phone preview with Evergreen](docs/theme-phone.png)

1. Choose **Gestation sample** in the project menu. Search for `cc-background` to preview choices or `ch2-homeroom` to see the forum. Select **Themes** in the top bar.
2. Open the **Original** dropdown and choose **Brockton Bay**, **Old Library**, **Deep Space** or **Evergreen**. Original uses the exact CSS in your story. The first edit from Original starts with Brockton Bay. Studio does not try to reverse-engineer custom stylesheets.
3. Switch between **Day** and **Night** and adjust each palette separately. Click a colour swatch or enter a six-digit hex value. The contrast indicator compares text with the page background and flags values below 4.5. Typography and button settings are shared across both modes.
4. Drag the sliders or use their arrow keys. Column width is measured in character units. Try the phone button to check wrapping. In a narrow window, use the panel icon beside Preview to open the passage list.
5. Use **Compare** for a temporary look at the original, **Reset** to remove Studio styling from this project, and the back and forward arrows in the editor to undo and redo edits. Close the panel to follow the game's own light or dark preference.
6. **Save as** makes a reusable copy in **My themes**. Open another story and choose that copy in the theme dropdown. Each project keeps its own values. Replacing or removing a library entry leaves existing projects unchanged. To move a theme between computers, use **Export theme** and **Import**. Imports are validated JSON and duplicate names receive a number.
7. **Export HTML** embeds both palettes and all current style settings. The temporary Compare view and the editor's Day or Night selection are preview controls. Exports keep the game's own mode switch. A theme styles the common reader, toolbar and choices. Story illustrations and dedicated interfaces such as PHO keep their own designs.

Studio saves edits to `%APPDATA%\Aurillian Studio\themes.json`, keyed by the full path of the story. Your Twee source is left untouched. Moving a story changes its path, so save a named copy before moving it. If you build with another compiler, Studio's local theme will not be included. Choose **Original** or **Reset** to export the unmodified story.

## Projects and previews

The **Sample** label identifies the included Gestation copy. To preview the live project instead, click **Open** and select the original `aurillian-framework-kit/my-game.twee`. Only open projects you trust. A Twee game can contain JavaScript.

1. Use **Ctrl+K** to search names, tags and source text. Type `ch2-homeroom` and press Enter to open the PHO discussion about Lung. Try `ch1-saturday-2` for Bakuda. Bookmark a passage with the ribbon beside it and filter with the ribbon above the search.
2. Choose **Preview** to play through choices. Switch between desktop and 390-pixel phone widths. **Play from start** begins a fresh run. Clicking a passage or restarting it also begins a fresh preview, so prior choices are lost. Ordinary in-game navigation carries state forward.
3. **Test setup** runs the included `debug-menu` when jumping directly into a scene. For Gestation, this supplies Alex / Skip. For more specific routes, open the Test passages group and play from `debug-menu`. Setup cannot infer every prerequisite or previous decision. A jump to a helper passage may produce no visible prose.
4. **Source** shows the selected passage and line numbers. Use **Edit** for scenes and **Notepad** for advanced changes. Save externally to refresh the preview. Toggle **Live reload** off to keep the current run, then use the refresh arrow or **Ctrl+R** to read the source again.
5. Select the project title for recent files, the sample, and **Show in folder**. **New story** creates a starter .twee file using the filename as its title. It will not replace an existing story.
6. Select the warning count for detected broken links, unbalanced macros and preview errors. **Export HTML** or **Ctrl+E** compiles a fresh playable game from disk with its original opening, without the Studio bridge or test file. Choose a new destination if you want to keep a previous build.

## Project layout

Studio opens one main .twee or .tw file. It uses an adjacent `aurillian-framework.js` and `tweego/storyformats/sugarcube-2/format.js` when present and otherwise uses its bundled copies. An optional sibling `test-debug.twee` is included only in previews. Keep independent games in separate folders. The passage list includes framework, setup, script, style and test entries. The footer counts compiled game passages only.

Standalone games with external media still need their relative asset folders beside the exported HTML. The preview allows local media inside the project folder and blocks external sites. The in-app session is isolated from browser saves. Preview saves are temporary and do not survive jumping or reloading. Recent files and bookmarks are stored in Studio's per-user library. Static validation cannot determine every dynamic destination or conditional route.

## Development

Use Windows x64 with Node.js 24 and npm. From this project directory run `npm ci`, then `npm start`. The installed desktop app needs neither Node.js nor Python. The first development build may need internet access for Electron.

- `npm test` checks the reference export, file preservation, effect round trips, conflict handling, test isolation, parsing, themes, presets, variables, source references and story routes.
- Add each release to the top of `src/releases.ts` with the exact package version. The history, version labels, first-run check and migration list use these entries. `src/systems.ts` provides templates, requirements and effects. `test/systems.test.cjs` covers release history and portable fields.
- `src/ProjectPanel.tsx` contains the project tools. `src/character.ts` generates the portable player fields and `src/recovery.ts` compares and restores backup files. The release tests cover these tools, condition groups and test-only links.
- `src/special.ts` renders and reads portable layouts. `src/pho.ts` edits PHO macros in place. `src/SpecialDesigner.tsx` provides the interface and `src/special-store.ts` saves reusable templates. `test/special.test.cjs` checks the sample threads, guarded replies and portable formats.
- `src/world.ts` indexes names and relationships. `src/world-store.ts` reads and saves project notes. `src/WorldPanel.tsx` contains the encyclopedia interface. `test/world.test.cjs` covers lookups, timelines, persistence and export isolation.
- `src/blocks.ts` reads and writes scene blocks. `src/BlockEditor.tsx` handles the visual controls and edit history. `test/blocks.test.cjs` checks recomposition of every playable Gestation passage.
- `src/effects.ts` reads and writes supported actions, validates values and estimates outcomes. `src/EffectPanel.tsx` provides the controls and the draft comparison.
- `src/PassageEditor.tsx` provides the writing interface. `src/editor.ts` converts between structured choices and Twee. `src/story-file.ts` prepares and validates edits, creates backups and replaces the source file.
- `src/graph.ts` extracts links, indexes passages, identifies potential issues and lays out the graph. `src/StoryMap.tsx` and `src/map.css` provide the interactive map.
- `npm run smoke` runs Electron with a temporary profile, previews scenes, tests project switching, theme controls, JSON transfer and file watching, captures screenshots, and opens an exported game. It uses temporary files in place of interactive file dialogs.
- `npm run portable` produces a Windows folder. Pass an unused directory with `npm run portable -- "C:\path\to\new-folder"` for a separate destination.
- `src/compiler.ts` implements the subset of Twee supported by this kit's aura-build.py. The reference hash tests target the unmodified sample in examples/Gestation. Keep that fixture intact for reproducible tests.
- `src/main.ts` owns file dialogs, the project library and sandboxed preview protocol. `src/preload.ts` exposes the limited desktop commands. `src/ui.tsx` and `src/ui.css` implement the workspace.
- `src/themes.ts` defines the design controls, validates theme files and generates the shared preview and export CSS. `src/ThemePanel.tsx`, `src/theme-store.ts` and `src/bridge.ts` handle editing, persistence and live updates.
- `src/variables.ts` defines presets, value validation and source references. `src/VariablePanel.tsx` handles edits and replay. `src/bridge.ts` applies test values and reports scene snapshots in previews only.

The included example and framework are local working copies. See runtime/licenses for the supplied terms. Windows builds also include Electron and UI library notices.
