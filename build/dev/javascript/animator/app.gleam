//// Animator -- an application for program-generated drawings.

import builtins
import data
import drawing
import editor
import errors
import gleam/float
import gleam/int
import gleam/list
import gleam/result
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/event
import parser
import render
import shape.{type Path}

/// Your app's public address, once you've deployed it in Problem 13, such as
/// "https://your-username.github.io/animator/".
pub const public_url = "https://aditya-patra.github.io/"

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = False

/// A link to your video from Problem 14, which anyone with the link can watch.
pub const video_url = "https://drive.google.com/file/d/1C4Ca2294eJdVvUh5aVUrw375gQYpvFBq/view?usp=sharing"

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = False

const default_code =
  "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n"

// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    source: String,
    code_open: Bool,
    output: String,
    shape_slider: Int,
    speed: Float,
    line_color: String,
    library: data.Library,
  )
}

pub type Msg {
  SetCode(String)
  SetShapeSlider(Int)
  SetSpeed(Float)
  SelectDrawing(String)
  SetColor(String)

  // Layout controls
  ToggleCode
}

// ── Init ───────────────────────────────────────────────────────────────────────

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  // Restore the library from localStorage (or start with the examples).
  let library = data.load()
  let source = data.source_of(library, library.selected)
  #(
    Model(
      source: source,
      code_open: True,
      output: "",
      shape_slider: 10,
      speed: 1.0,
      line_color: "#ffffff",
      library: library,
    ),
    effect.batch([
      editor.mount(source, SetCode),
      effect.from(fn(dispatch) { dispatch(SetCode(source)) }),
      effect.from(fn(_dispatch) { render.set_speed(1.0) }),
    ]),
  )
}

// Parse and evaluate a draw function at the given shape-slider value, returning
// the rendered paths on success, or a human-readable message on failure.
fn run_source(shape_slider: Int, source: String) -> Result(List(Path), String) {
  case parser.parse_program(source, builtins.global_frame()) {
    Error(msg) -> Error(msg)
    Ok(program) ->
      drawing.try_draw(shape_slider, program)
      // Convert Error(EvalError) to Error(String) with a useful error message.
      |> result.map_error(errors.error_message)
  }
}

// Draw the source on success, or clear the canvas on failure. Returns the
// error message to display ("" when there is no error).
fn show(shape_slider: Int, source: String, line_color: String) -> String {
  case run_source(shape_slider, source) {
    Ok(paths) -> {
      render.set_drawing(
        list.map(paths, fn(path) { render.render_path(path, line_color) }),
      )
      ""
    }
    Error(msg) -> {
      render.set_drawing([])
      msg
    }
  }
}

// ── Update ─────────────────────────────────────────────────────────────────────

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())
    SetColor(value) -> #(
      Model(
        ..model,
        line_color: value,
        output: show(model.shape_slider, model.source, value),
      ),
      effect.none(),
    )

    SetShapeSlider(value) -> #(
      Model(
        ..model,
        shape_slider: value,
        output: show(value, model.source, model.line_color),
      ),
      effect.none(),
    )

    SetSpeed(value) -> {
      render.set_speed(value)
      #(Model(..model, speed: value), effect.none())
    }

    // After each keystroke in the editor, evaluate user code, report errors,
    // and save the library to localStorage.
    SetCode(text) -> {
      let library = data.set_source(model.library, model.library.selected, text)
      data.save(library)
      #(
        Model(
          ..model,
          source: text,
          library: library,
          output: show(model.shape_slider, text, model.line_color),
        ),
        effect.none(),
      )
    }

    SelectDrawing(name) ->
      case name {
        // The "New drawing…" option has the empty string as its value.
        "" ->
          case data.prompt_drawing_name() {
            "" -> #(model, effect.none())
            new_name ->
              open_drawing(
                model,
                data.add_drawing(model.library, new_name, default_code),
              )
          }
        _ -> open_drawing(model, data.Library(..model.library, selected: name))
      }
  }
}

// Text field for selecting the line color.
fn view_color_input(model: Model) -> Element(Msg) {
  html.div([], [
    html.label([], [html.text("Line color (hex)")]),
    html.input([
      attr.attribute("type", "text"),
      attr.attribute("placeholder", "#ffffff"),
      attr.attribute("maxlength", "7"),
      attr.attribute("value", model.line_color),
      attr.attribute("data-test-id", "line-color-input"),
      event.on_input(SetColor),
    ]),
  ])
}

// Switch to the selected drawing: save the library, show its code in the
// editor, and draw it (or show its error and draw nothing).
fn open_drawing(model: Model, library: data.Library) -> #(Model, Effect(Msg)) {
  data.save(library)
  let source = data.source_of(library, library.selected)
  #(
    Model(
      ..model,
      library: library,
      source: source,
      output: show(model.shape_slider, source, model.line_color),
    ),
    editor.mount(source, SetCode),
  )
}

// ── View ──────────────────────────────────────────────────────────────────
//
// Two side-by-side panes: the code editor on the left and its rendered output on
// the right. The code column can be hidden to expand the right pane.

pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }
  // The code column still exists even when hidden (CSS collapses it) so the
  // mounted CodeMirror editor keeps its state across show/hide.
  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      editor.view_panel(ToggleCode),
    ]),
    view_anim(model),
  ])
}

// One <option> element. Built with element.element so it compiles no matter
// which signature html.option has in your Lustre version.
fn view_option(value: String, label: String, selected: Bool) -> Element(Msg) {
  element.element(
    "option",
    [attr.attribute("value", value), attr.selected(selected)],
    [html.text(label)],
  )
}

// The drop-down of saved drawings, plus an entry for creating a new one.
fn view_drawing_select(model: Model) -> Element(Msg) {
  let options =
    list.map(model.library.drawings, fn(drawing) {
      view_option(drawing.0, drawing.0, drawing.0 == model.library.selected)
    })
  html.select(
    [
      attr.attribute("data-test-id", "drawing-select"),
      event.on_input(SelectDrawing),
    ],
    list.append(options, [view_option("", "New drawing…", False)]),
  )
}

fn view_anim(model: Model) -> Element(Msg) {
  html.div([attr.class("canvas-area")], [
    view_reveal_code(model),

    // Drawing selector
    view_drawing_select(model),
    // Line color input
    view_color_input(model),

    // Shape slider
    html.div([], [
      html.label([], [html.text("Shape slider")]),
      html.input([
        attr.attribute("type", "range"),
        attr.attribute("min", "0"),
        attr.attribute("max", "100"),
        attr.attribute("step", "1"),
        attr.attribute("value", int.to_string(model.shape_slider)),
        attr.attribute("data-test-id", "shape-slider"),
        event.on_input(fn(value) {
          case int.parse(value) {
            Ok(number) -> SetShapeSlider(number)
            Error(_) -> SetShapeSlider(model.shape_slider)
          }
        }),
      ]),
    ]),

    // Speed slider
    html.div([], [
      html.label([], [html.text("Animation speed")]),
      html.input([
        attr.attribute("type", "range"),
        attr.attribute("min", "-5"),
        attr.attribute("max", "5"),
        attr.attribute("step", "1"),
        attr.attribute("value", float.to_string(model.speed)),
        attr.attribute("data-test-id", "speed-slider"),
        event.on_input(fn(value) {
          // Slider values like "5" or "-5" have no decimal point, so parse
          // as an Int first, falling back to Float for fractional steps.
          case int.parse(value) {
            Ok(number) -> SetSpeed(int.to_float(number))
            Error(_) ->
              case float.parse(value) {
                Ok(number) -> SetSpeed(number)
                Error(_) -> SetSpeed(model.speed)
              }
          }
        }),
      ]),
    ]),

    // Animation canvas
    html.canvas([
      attr.class("canvas"),
      attr.attribute("id", "animation-canvas"),
    ]),

    html.pre([attr.class("output")], [html.text(model.output)]),
  ])
}

// The button that brings the code column back, overlaid on the top-left of the
// right pane. Nothing is rendered while the column is already showing (its own
// header holds the button that hides it).
fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}
