<!-- Part 2/2 of paper-openhands -->

The framework offers several advantages, including 1) Prompt regression testing: Stored prompt-response pairs facilitate change tracking and provide a reference for new team members to understand LLM interactions, 2) Multi-platform support: Tests are automatically scheduled for every pull request and commit on the main branch, running across multiple platforms, environments, and agents, including Linux and Mac, and in local, SSH, and exec sandboxes, and 3) Comprehensive error detection: It captures errors in prompt generation, message passing, and sandbox execution, thereby maintaining a high test coverage.

## Appendix F Additional Results For GPQA Benchmark

We showcase more detailed results, including performance on other subsets for GPQA benchmark in Tab. 7.

Table 7: Full Evaluation Results on the GPQA Benchmark [50] (§4.4).

Evaluation Method and Model
Accuracy by subset (%)
Avg Cost ($)

Diamond Set
Main Set
Extended Set

Expert Human Validators
81.2
72.5
65.4
N/A

Non-Expert Human Validators
21.9
30.5
33.9
N/A

Few-Shot CoT Llama-2-70B-chat
28.1
29.1
30.4
N/A

Few-Shot CoT GPT-3.5-turbo-16k
29.6
28.0
28.2
N/A

Few-Shot CoT GPT-4
38.8
39.7
38.7
N/A

GPT-4 with search (backoff to CoT on abstention)
38.8
41.0
39.4
N/A

OpenDevin + CodeActAgent v1.5 + GPT3.5-turbo
27.9
23.4
26.1
0.012

OpenDevin + CodeActAgent v1.5 + GPT4-turbo
51.8
47.4
42.4
0.501

OpenDevin + CodeActAgent v1.5 + GPT4o
53.1
49.3
52.8
0.054

## Appendix G In-context Demonstration for CodeActSWEAgent

The prompt is re-adopted from the SWE-agent’s released trajectory (https://github.com/princeton-nlp/SWE-agent/tree/main/trajectories/demonstrations). The prompt can be found at https://github.com/OpenDevin/OpenDevin/blob/main/agenthub/codeact_swe_agent/prompt.py.

## Appendix H Supported AgentSkills

As of OpenDevin v0.6, we support the following list of skills.
Please refer to the source code for the most up-to-date list of skills: https://github.com/OpenDevin/OpenDevin/blob/main/opendevin/runtime/plugins/agent_skills/agentskills.py

⬇
def open_file(path: str, line_number: Optional[int] = None) -> None:

    """

␣␣␣␣Opens␣the␣file␣at␣the␣given␣path␣in␣the␣editor.␣If␣line_number␣is␣provided,␣the␣window␣will␣be␣moved␣to␣include␣that␣line.

␣␣␣␣Args:

␣␣␣␣␣␣␣␣path:␣str:␣The␣path␣to␣the␣file␣to␣open.

␣␣␣␣␣␣␣␣line_number:␣Optional[int]:␣The␣line␣number␣to␣move␣to.

␣␣␣␣"""

    pass

def goto_line(line_number: int) -> None:

    """

␣␣␣␣Moves␣the␣window␣to␣show␣the␣specified␣line␣number.

␣␣␣␣Args:

␣␣␣␣␣␣␣␣line_number:␣int:␣The␣line␣number␣to␣move␣to.

␣␣␣␣"""

    pass

def scroll_down() -> None:

    """Moves␣the␣window␣down␣by␣100␣lines.

␣␣␣␣Args:

␣␣␣␣␣␣␣␣None

␣␣␣␣"""

    pass

def scroll_up() -> None:

    """Moves␣the␣window␣up␣by␣100␣lines.

␣␣␣␣Args:

␣␣␣␣␣␣␣␣None

␣␣␣␣"""

    pass

def create_file(filename: str) -> None:

    """Creates␣and␣opens␣a␣new␣file␣with␣the␣given␣name.

␣␣␣␣Args:

␣␣␣␣␣␣␣␣filename:␣str:␣The␣name␣of␣the␣file␣to␣create.

␣␣␣␣"""

    pass

def edit_file(start: int, end: int, content: str) -> None:

    """Edit␣a␣file.

␣␣␣␣It␣replaces␣lines␣‘start‘␣through␣‘end‘␣(inclusive)␣with␣the␣given␣text␣‘content‘␣in␣the␣open␣file.␣Remember,␣the␣file␣must␣be␣open␣before␣editing.

␣␣␣␣Args:

␣␣␣␣␣␣␣␣start:␣int:␣The␣start␣line␣number.␣Must␣satisfy␣start␣>=␣1.

␣␣␣␣␣␣␣␣end:␣int:␣The␣end␣line␣number.␣Must␣satisfy␣start␣<=␣end␣<=␣number␣of␣lines␣in␣the␣file.

␣␣␣␣␣␣␣␣content:␣str:␣The␣content␣to␣replace␣the␣lines␣with.

␣␣␣␣"""

    pass

def search_dir(search_term: str, dir_path: str = ’./’) -> None:

    """Searches␣for␣search_term␣in␣all␣files␣in␣dir.␣If␣dir␣is␣not␣provided,␣searches␣in␣the␣current␣directory.

␣␣␣␣Args:

␣␣␣␣␣␣␣␣search_term:␣str:␣The␣term␣to␣search␣for.

␣␣␣␣␣␣␣␣dir_path:␣Optional[str]:␣The␣path␣to␣the␣directory␣to␣search.

␣␣␣␣"""

    pass

def search_file(search_term: str, file_path: Optional[str] = None) -> None:

    """Searches␣for␣search_term␣in␣file.␣If␣file␣is␣not␣provided,␣searches␣in␣the␣current␣open␣file.

␣␣␣␣Args:

␣␣␣␣␣␣␣␣search_term:␣str:␣The␣term␣to␣search␣for.

␣␣␣␣␣␣␣␣file_path:␣Optional[str]:␣The␣path␣to␣the␣file␣to␣search.

␣␣␣␣"""

    pass

def find_file(file_name: str, dir_path: str = ’./’) -> None:

    """Finds␣all␣files␣with␣the␣given␣name␣in␣the␣specified␣directory.

␣␣␣␣Args:

␣␣␣␣␣␣␣␣file_name:␣str:␣The␣name␣of␣the␣file␣to␣find.

␣␣␣␣␣␣␣␣dir_path:␣Optional[str]:␣The␣path␣to␣the␣directory␣to␣search.

␣␣␣␣"""

    pass

def parse_pdf(file_path: str) -> None:

    """Parses␣the␣content␣of␣a␣PDF␣file␣and␣prints␣it.

␣␣␣␣Args:

␣␣␣␣␣␣␣␣file_path:␣str:␣The␣path␣to␣the␣file␣to␣open.

␣␣␣␣"""

    pass

def parse_docx(file_path: str) -> None:

    """

␣␣␣␣Parses␣the␣content␣of␣a␣DOCX␣file␣and␣prints␣it.

␣␣␣␣Args:

␣␣␣␣␣␣␣␣file_path:␣str:␣The␣path␣to␣the␣file␣to␣open.

␣␣␣␣"""

    pass

def parse_latex(file_path: str) -> None:

    """

␣␣␣␣Parses␣the␣content␣of␣a␣LaTex␣file␣and␣prints␣it.

␣␣␣␣Args:

␣␣␣␣␣␣␣␣file_path:␣str:␣The␣path␣to␣the␣file␣to␣open.

␣␣␣␣"""

    pass

def parse_audio(file_path: str, model: str = ’whisper-1’) -> None:

    """

␣␣␣␣Parses␣the␣content␣of␣an␣audio␣file␣and␣prints␣it.

␣␣␣␣Args:

␣␣␣␣␣␣␣␣file_path:␣str:␣The␣path␣to␣the␣audio␣file␣to␣transcribe.

␣␣␣␣␣␣␣␣model:␣Optional[str]:␣The␣audio␣model␣to␣use␣for␣transcription.␣Defaults␣to␣’whisper-1’.

␣␣␣␣"""

    pass

def parse_image(

    file_path: str, task: str = ’Describe␣this␣image␣as␣detail␣as␣possible.’

) -> None:

    """

␣␣␣␣Parses␣the␣content␣of␣an␣image␣file␣and␣prints␣the␣description.

␣␣␣␣Args:

␣␣␣␣␣␣␣␣file_path:␣str:␣The␣path␣to␣the␣file␣to␣open.

␣␣␣␣␣␣␣␣task:␣Optional[str]:␣The␣task␣description␣for␣the␣API␣call.␣Defaults␣to␣’Describe␣this␣image␣as␣detail␣as␣possible.’.

␣␣␣␣"""

    pass

def parse_video(

    file_path: str,

    task: str = ’Describe␣this␣image␣as␣detail␣as␣possible.’,

    frame_interval: int = 30,

) -> None:

    """

␣␣␣␣Parses␣the␣content␣of␣an␣image␣file␣and␣prints␣the␣description.

␣␣␣␣Args:

␣␣␣␣␣␣␣␣file_path:␣str:␣The␣path␣to␣the␣video␣file␣to␣open.

␣␣␣␣␣␣␣␣task:␣Optional[str]:␣The␣task␣description␣for␣the␣API␣call.␣Defaults␣to␣’Describe␣this␣image␣as␣detail␣as␣possible.’.

␣␣␣␣␣␣␣␣frame_interval:␣Optional[int]:␣The␣interval␣between␣frames␣to␣analyze.␣Defaults␣to␣30.

␣␣␣␣"""

    pass

def parse_pptx(file_path: str) -> None:

    """

␣␣␣␣Parses␣the␣content␣of␣a␣pptx␣file␣and␣prints␣it.

␣␣␣␣Args:

␣␣␣␣␣␣␣␣file_path:␣str:␣The␣path␣to␣the␣file␣to␣open.

␣␣␣␣"""

    pass

## Appendix I BrowserGym Actions

The following are all the supported actions defined in BrowserGym88
            8

          https://github.com/ServiceNow/BrowserGym/blob/main/core/src/browsergym/core/action/functions.py as of v0.3.4.
The actions can be categorized into several types and can be configured to use only a subset of the functionality.
There are agent control actions, navigation actions, page element-based actions, coordinate-based actions, as well as tab-related actions.
We use these actions from the BrowserGym library as our main browsing action primitives.

⬇
def send_msg_to_user(text: str):

    """

␣␣␣␣Sends␣a␣message␣to␣the␣user.

␣␣␣␣Examples:

␣␣␣␣␣␣␣␣send_msg_to_user("Based on the results of my search, the city was built in 1751.")

␣␣␣␣"""

    pass

def report_infeasible(reason: str):

    """

␣␣␣␣Notifies␣the␣user␣that␣their␣instructions␣are␣infeasible.

␣␣␣␣Examples:

␣␣␣␣␣␣␣␣report_infeasible("I cannot follow these instructions because there is no email field in this form.")

␣␣␣␣"""

    pass

def noop(wait_ms: float = 1000):

    """

␣␣␣␣Do␣nothing,␣and␣optionally␣wait␣for␣the␣given␣time␣(in␣milliseconds).

␣␣␣␣Examples:

␣␣␣␣␣␣␣␣noop()

␣␣␣␣␣␣␣␣noop(500)

␣␣␣␣"""

    pass

# https://playwright.dev/docs/input#text-input

def fill(bid: str, value: str):

    """

␣␣␣␣Fill␣out␣a␣form␣field.␣It␣focuses␣the␣element␣and␣triggers␣an␣input␣event␣with␣the␣entered␣text.

␣␣␣␣It␣works␣for␣<input>,␣<textarea>␣and␣[contenteditable]␣elements.

␣␣␣␣Examples:

␣␣␣␣␣␣␣␣fill(’237’,␣’example␣value’)

␣␣␣␣␣␣␣␣fill(’45’,␣"multi-line\\nexample")

␣␣␣␣␣␣␣␣fill(’a12’,␣"example with \\"quotes\\"")

␣␣␣␣"""

    pass

# https://playwright.dev/python/docs/api/class-locator#locator-check

def check(bid: str):

    """

␣␣␣␣Ensure␣a␣checkbox␣or␣radio␣element␣is␣checked.

␣␣␣␣Examples:

␣␣␣␣␣␣␣␣check(’55’)

␣␣␣␣"""

    pass

# https://playwright.dev/python/docs/api/class-locator#locator-uncheck

def uncheck(bid: str):

    """

␣␣␣␣Ensure␣a␣checkbox␣or␣radio␣element␣is␣unchecked.

␣␣␣␣Examples:

␣␣␣␣␣␣␣␣uncheck(’a5289’)

␣␣␣␣"""

    pass

# https://playwright.dev/docs/input#select-options

def select_option(bid: str, options: str | list[str]):

    """

␣␣␣␣Select␣one␣or␣multiple␣options␣in␣a␣<select>␣element.␣You␣can␣specify

␣␣␣␣option␣value␣or␣label␣to␣select.␣Multiple␣options␣can␣be␣selected.

␣␣␣␣Examples:

␣␣␣␣␣␣␣␣select_option(’a48’,␣"blue")

␣␣␣␣␣␣␣␣select_option(’c48’,␣["red",␣"green",␣"blue"])

␣␣␣␣"""

    pass

# https://playwright.dev/python/docs/api/class-locator#locator-click

def click(

    bid: str,

    button: Literal["left", "middle", "right"] = "left",

    modifiers: list[Literal["Alt", "Control", "Meta", "Shift"]] = [],

):

    """

␣␣␣␣Click␣an␣element.

␣␣␣␣Examples:

␣␣␣␣␣␣␣␣click(’a51’)

␣␣␣␣␣␣␣␣click(’b22’,␣button="right")

␣␣␣␣␣␣␣␣click(’48’,␣button="middle",␣modifiers=["Shift"])

␣␣␣␣"""

    pass

# https://playwright.dev/python/docs/api/class-locator#locator-dblclick

def dblclick(

    bid: str,

    button: Literal["left", "middle", "right"] = "left",

    modifiers: list[Literal["Alt", "Control", "Meta", "Shift"]] = [],

):

    """

␣␣␣␣Double␣click␣an␣element.

␣␣␣␣Examples:

␣␣␣␣␣␣␣␣dblclick(’12’)

␣␣␣␣␣␣␣␣dblclick(’ca42’,␣button="right")

␣␣␣␣␣␣␣␣dblclick(’178’,␣button="middle",␣modifiers=["Shift"])

␣␣␣␣"""

    pass

# https://playwright.dev/python/docs/api/class-locator#locator-hover

def hover(bid: str):

    """

␣␣␣␣Hover␣over␣an␣element.

␣␣␣␣Examples:

␣␣␣␣␣␣␣␣hover(’b8’)

␣␣␣␣"""

    pass

# https://playwright.dev/python/docs/input#keys-and-shortcuts

def press(bid: str, key_comb: str):

    """

␣␣␣␣Focus␣the␣matching␣element␣and␣press␣a␣combination␣of␣keys.␣It␣accepts

␣␣␣␣the␣logical␣key␣names␣that␣are␣emitted␣in␣the␣keyboardEvent.key␣property

␣␣␣␣of␣the␣keyboard␣events:␣Backquote,␣Minus,␣Equal,␣Backslash,␣Backspace,

␣␣␣␣Tab,␣Delete,␣Escape,␣ArrowDown,␣End,␣Enter,␣Home,␣Insert,␣PageDown,␣PageUp,

␣␣␣␣ArrowRight,␣ArrowUp,␣F1␣-␣F12,␣Digit0␣-␣Digit9,␣KeyA␣-␣KeyZ,␣etc.␣You␣can

␣␣␣␣alternatively␣specify␣a␣single␣character␣you’d␣like␣to␣produce␣such␣as␣"a"

␣␣␣␣or␣"#". Following modification shortcuts are also supported: Shift, Control,

    Alt, Meta.

    Examples:

        press(’88’, ’Backspace’)

        press(’a26’, ’Control+a’)

        press(’a61’, ’Meta+Shift+t’)

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-locator#locator-focus

def␣focus(bid:␣str):

␣␣␣␣"""

    Focus the matching element.

    Examples:

        focus(’b455’)

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-locator#locator-clear

def␣clear(bid:␣str):

␣␣␣␣"""

    Clear the input field.

    Examples:

        clear(’996’)

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/input#drag-and-drop

def␣drag_and_drop(from_bid:␣str,␣to_bid:␣str):

␣␣␣␣"""

    Perform a drag & drop. Hover the element that will be dragged. Press

    left mouse button. Move mouse to the element that will receive the

    drop. Release left mouse button.

    Examples:

        drag_and_drop(’56’, ’498’)

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-mouse#mouse-wheel

def␣scroll(delta_x:␣float,␣delta_y:␣float):

␣␣␣␣"""

    Scroll horizontally and vertically. Amounts in pixels, positive for right or down scrolling, negative for left or up scrolling. Dispatches a wheel event.

    Examples:

        scroll(0, 200)

        scroll(-50.2, -100.5)

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-mouse#mouse-move

def␣mouse_move(x:␣float,␣y:␣float):

␣␣␣␣"""

    Move the mouse to a location. Uses absolute client coordinates in pixels.

    Dispatches a mousemove event.

    Examples:

        mouse_move(65.2, 158.5)

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-mouse#mouse-up

def␣mouse_up(x:␣float,␣y:␣float,␣button:␣Literal["left",␣"middle",␣"right"]␣=␣"left"):

␣␣␣␣"""

    Move the mouse to a location then release a mouse button. Dispatches

    mousemove and mouseup events.

    Examples:

        mouse_up(250, 120)

        mouse_up(47, 252, ’right’)

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-mouse#mouse-down

def␣mouse_down(x:␣float,␣y:␣float,␣button:␣Literal["left",␣"middle",␣"right"]␣=␣"left"):

␣␣␣␣"""

    Move the mouse to a location then press and hold a mouse button. Dispatches

    mousemove and mousedown events.

    Examples:

        mouse_down(140.2, 580.1)

        mouse_down(458, 254.5, ’middle’)

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-mouse#mouse-click

def␣mouse_click(x:␣float,␣y:␣float,␣button:␣Literal["left",␣"middle",␣"right"]␣=␣"left"):

␣␣␣␣"""

    Move the mouse to a location and click a mouse button. Dispatches mousemove,

    mousedown and mouseup events.

    Examples:

        mouse_click(887.2, 68)

        mouse_click(56, 712.56, ’right’)

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-mouse#mouse-dblclick

def␣mouse_dblclick(x:␣float,␣y:␣float,␣button:␣Literal["left",␣"middle",␣"right"]␣=␣"left"):

␣␣␣␣"""

    Move the mouse to a location and double click a mouse button. Dispatches

    mousemove, mousedown and mouseup events.

    Examples:

        mouse_dblclick(5, 236)

        mouse_dblclick(87.5, 354, ’right’)

    """

␣␣␣␣pass

def␣mouse_drag_and_drop(from_x:␣float,␣from_y:␣float,␣to_x:␣float,␣to_y:␣float):

␣␣␣␣"""

    Drag and drop from a location to a location. Uses absolute client

    coordinates in pixels. Dispatches mousemove, mousedown and mouseup

    events.

    Examples:

        mouse_drag_and_drop(10.7, 325, 235.6, 24.54)

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-keyboard#keyboard-press

def␣keyboard_press(key:␣str):

␣␣␣␣"""

    Press a combination of keys. Accepts the logical key names that are

    emitted in the keyboardEvent.key property of the keyboard events:

    Backquote, Minus, Equal, Backslash, Backspace, Tab, Delete, Escape,

    ArrowDown, End, Enter, Home, Insert, PageDown, PageUp, ArrowRight,

    ArrowUp, F1 - F12, Digit0 - Digit9, KeyA - KeyZ, etc. You can

    alternatively specify a single character you’d␣like␣to␣produce␣such

␣␣␣␣as␣"a"␣or␣"#".␣Following␣modification␣shortcuts␣are␣also␣supported:

␣␣␣␣Shift,␣Control,␣Alt,␣Meta.

␣␣␣␣Examples:

␣␣␣␣␣␣␣␣keyboard_press(’Backspace’)

␣␣␣␣␣␣␣␣keyboard_press(’Control+a’)

␣␣␣␣␣␣␣␣keyboard_press(’Meta+Shift+t’)

␣␣␣␣␣␣␣␣page.keyboard.press("PageDown")

␣␣␣␣"""

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-keyboard#keyboard-up

def␣keyboard_up(key:␣str):

␣␣␣␣"""

␣␣␣␣Release␣a␣keyboard␣key.␣Dispatches␣a␣keyup␣event.␣Accepts␣the␣logical

␣␣␣␣key␣names␣that␣are␣emitted␣in␣the␣keyboardEvent.key␣property␣of␣the

␣␣␣␣keyboard␣events:␣Backquote,␣Minus,␣Equal,␣Backslash,␣Backspace,␣Tab,

␣␣␣␣Delete,␣Escape,␣ArrowDown,␣End,␣Enter,␣Home,␣Insert,␣PageDown,␣PageUp,

␣␣␣␣ArrowRight,␣ArrowUp,␣F1␣-␣F12,␣Digit0␣-␣Digit9,␣KeyA␣-␣KeyZ,␣etc.

␣␣␣␣You␣can␣alternatively␣specify␣a␣single␣character␣you’d like to produce

    such as "a" or "#".

    Examples:

        keyboard_up(’Shift’)

        keyboard_up(’c’)

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-keyboard#keyboard-down

def␣keyboard_down(key:␣str):

␣␣␣␣"""

    Press and holds a keyboard key. Dispatches a keydown event. Accepts the

    logical key names that are emitted in the keyboardEvent.key property of

    the keyboard events: Backquote, Minus, Equal, Backslash, Backspace, Tab,

    Delete, Escape, ArrowDown, End, Enter, Home, Insert, PageDown, PageUp,

    ArrowRight, ArrowUp, F1 - F12, Digit0 - Digit9, KeyA - KeyZ, etc. You can

    alternatively specify a single character such as "a" or "#".

    Examples:

        keyboard_up(’Shift’)

        keyboard_up(’c’)

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-keyboard#keyboard-type

def␣keyboard_type(text:␣str):

␣␣␣␣"""

    Types a string of text through the keyboard. Sends a keydown, keypress/input,

    and keyup event for each character in the text. Modifier keys DO NOT affect

    keyboard_type. Holding down Shift will not type the text in upper case.

    Examples:

        keyboard_type(’Hello␣world!’)

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-keyboard#keyboard-insert-text

def␣keyboard_insert_text(text:␣str):

␣␣␣␣"""

    Insert a string of text in the currently focused element. Dispatches only input

    event, does not emit the keydown, keyup or keypress events. Modifier keys DO NOT

    affect keyboard_insert_text. Holding down Shift will not type the text in upper

    case.

    Examples:

        keyboard_insert_text(’Hello␣world!’)

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-page#page-goto

def␣goto(url:␣str):

␣␣␣␣"""

    Navigate to a url.

    Examples:

        goto(’http://www.example.com’)

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-page#page-go-back

def␣go_back():

␣␣␣␣"""

    Navigate to the previous page in history.

    Examples:

        go_back()

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-page#page-go-forward

def␣go_forward():

␣␣␣␣"""

    Navigate to the next page in history.

    Examples:

        go_forward()

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-browsercontext#browser-context-new-page

def␣new_tab():

␣␣␣␣"""

    Open a new tab. It will become the active one.

    Examples:

        new_tab()

    """

␣␣␣␣global␣page

␣␣␣␣#␣set␣the␣new␣page␣as␣the␣active␣page

␣␣␣␣page␣=␣page.context.new_page()

␣␣␣␣#␣trigger␣the␣callback␣that␣sets␣this␣page␣as␣active␣in␣browsergym

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-page#page-close

def␣tab_close():

␣␣␣␣"""

    Close the current tab.

    Examples:

        tab_close()

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/api/class-page#page-bring-to-front

def␣tab_focus(index:␣int):

␣␣␣␣"""

    Bring tab to front (activate tab).

    Examples:

        tab_focus(2)

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/input#upload-files

def␣upload_file(bid:␣str,␣file:␣str␣|␣list[str]):

␣␣␣␣"""

    Click an element and wait for a "filechooser" event, then select one

    or multiple input files for upload. Relative file paths are resolved

    relative to the current working directory. An empty list clears the

    selected files.

    Examples:

        upload_file("572", "my_receipt.pdf")

        upload_file("63", ["<local-home>/Documents/image.jpg", "<local-home>/Documents/file.zip"])

    """

␣␣␣␣pass

#␣https://playwright.dev/python/docs/input#upload-files

def␣mouse_upload_file(x:␣float,␣y:␣float,␣file:␣str␣|␣list[str]):

␣␣␣␣"""

    Click a location and wait for a "filechooser" event, then select one

    or multiple input files for upload. Relative file paths are resolved

    relative to the current working directory. An empty list clears the

    selected files.

    Examples:

        mouse_upload_file(132.1, 547, "my_receipt.pdf")

        mouse_upload_file(328, 812, ["<local-home>/Documents/image.jpg", "<local-home>/Documents/file.zip"])

    """

␣␣␣␣pass"

## Appendix J Browsing Agent Details

The following shows an example prompt containing all the information required for the current step to make a prediction about the next browsing actions.
Note that we also instruct the agent to predict multiple actions in one turn if the agent thinks they are meant to be executed sequentially without any feedback from the page.
This could save turns for common workflows that consist of a sequence of actions on the same page without any observation change, such as filling the username and password and submit in a login page.

⬇
# Instructions

Review the current state of the page and all other information to find the best possible next action to accomplish your goal. Your answer will be interpreted and executed by a program, make sure to follow the formatting instructions.

# Goal:

Browse localhost:8000, and tell me the ultimate answer to life. Do not ask me for confirmation at any point.

# Action Space

16 different types of actions are available.

noop(wait_ms: float = 1000)

    Examples:

        noop()

        noop(500)

send_msg_to_user(text: str)

    Examples:

        send_msg_to_user(’Based on the results of my search, the city was built in 1751.’)

scroll(delta_x: float, delta_y: float)

    Examples:

        scroll(0, 200)

        scroll(-50.2, -100.5)

fill(bid: str, value: str)

    Examples:

        fill(’237’, ’example value’)

        fill(’45’, ’multi-line\nexample’)

        fill(’a12’, ’example with "quotes"’)

select_option(bid: str, options: str | list[str])

    Examples:

        select_option(’48’, ’blue’)

        select_option(’48’, [’red’, ’green’, ’blue’])

click(bid: str, button: Literal[’left’, ’middle’, ’right’] = ’left’, modifiers: list[typing.Literal[’Alt’, ’Control’, ’Meta’, ’Shift’]] = [])

    Examples:

        click(’51’)

        click(’b22’, button=’right’)

        click(’48’, button=’middle’, modifiers=[’Shift’])

dblclick(bid: str, button: Literal[’left’, ’middle’, ’right’] = ’left’, modifiers: list[typing.Literal[’Alt’, ’Control’, ’Meta’, ’Shift’]] = [])

    Examples:

        dblclick(’12’)

        dblclick(’ca42’, button=’right’)

        dblclick(’178’, button=’middle’, modifiers=[’Shift’])

hover(bid: str)

    Examples:

        hover(’b8’)

press(bid: str, key_comb: str)

    Examples:

        press(’88’, ’Backspace’)

        press(’a26’, ’Control+a’)

        press(’a61’, ’Meta+Shift+t’)

focus(bid: str)

    Examples:

        focus(’b455’)

clear(bid: str)

    Examples:

        clear(’996’)

drag_and_drop(from_bid: str, to_bid: str)

    Examples:

        drag_and_drop(’56’, ’498’)

upload_file(bid: str, file: str | list[str])

    Examples:

        upload_file(’572’, ’my_receipt.pdf’)

        upload_file(’63’, [’<local-home>/Documents/image.jpg’, ’<local-home>/Documents/file.zip’])

go_back()

    Examples:

        go_back()

go_forward()

    Examples:

        go_forward()

goto(url: str)

    Examples:

        goto(’http://www.example.com’)

Multiple actions can be provided at once. Example:

fill(’a12’, ’example with "quotes"’)

click(’51’)

click(’48’, button=’middle’, modifiers=[’Shift’])

Multiple actions are meant to be executed sequentially without any feedback from the page.

Don’t execute multiple actions at once if you need feedback from the page.

# Current Accessibility Tree:

RootWebArea ’The Ultimate Answer’, focused

        [8] heading ’The Ultimate Answer’

        [9] paragraph ”

                StaticText ’Click the button to reveal the answer to life, the universe, and everything.’

        [10] button ’Click me’, clickable

# Previous Actions

goto(’http://localhost:8000’)

Here is an example with chain of thought of a valid action when clicking on a button:

"

In order to accomplish my goal I need to click on the button with bid 12

“‘click("12")“‘

And an example response to the above prompt is:

⬇
In order to accomplish my goal, I need to click on the button with bid 10 to reveal the answer to life, the universe, and everything.

“‘click("10")“‘

For the evaluation on WebArena benchmark, since some of the tasks require checking for answer exact match on the agent’s message back to the user, we add the following instruction to let the agent reply with only a concise answer string when messaging the user to prevent the agent from failing the test due to extra text:

⬇
Here is another example with chain of thought of a valid action when providing a concise answer to user:

"

In order to accomplish my goal I need to send the information asked back to the user. This page list the information of HP Inkjet Fax Machine, which is the product identified in the objective. Its price is $279.49. I will send a message back to user with the answer.

“‘send_msg_to_user("$279.49")“‘

"
