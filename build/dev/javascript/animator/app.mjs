//# sourceMappingURL=app.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import {
  Ok,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

const FILEPATH = "src\\app.gleam";

export class Model extends $CustomType {
  constructor(source, code_open, output, shape_slider, speed, line_color, library) {
    super();
    this.source = source;
    this.code_open = code_open;
    this.output = output;
    this.shape_slider = shape_slider;
    this.speed = speed;
    this.line_color = line_color;
    this.library = library;
  }
}
export const Model$Model = (source, code_open, output, shape_slider, speed, line_color, library) =>
  new Model(source, code_open, output, shape_slider, speed, line_color, library);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$source = (value) => value.source;
export const Model$Model$0 = (value) => value.source;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$1 = (value) => value.code_open;
export const Model$Model$output = (value) => value.output;
export const Model$Model$2 = (value) => value.output;
export const Model$Model$shape_slider = (value) => value.shape_slider;
export const Model$Model$3 = (value) => value.shape_slider;
export const Model$Model$speed = (value) => value.speed;
export const Model$Model$4 = (value) => value.speed;
export const Model$Model$line_color = (value) => value.line_color;
export const Model$Model$5 = (value) => value.line_color;
export const Model$Model$library = (value) => value.library;
export const Model$Model$6 = (value) => value.library;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class SetShapeSlider extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShapeSlider = ($0) => new SetShapeSlider($0);
export const Msg$isSetShapeSlider = (value) => value instanceof SetShapeSlider;
export const Msg$SetShapeSlider$0 = (value) => value[0];

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class SelectDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SelectDrawing = ($0) => new SelectDrawing($0);
export const Msg$isSelectDrawing = (value) => value instanceof SelectDrawing;
export const Msg$SelectDrawing$0 = (value) => value[0];

export class SetColor extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetColor = ($0) => new SetColor($0);
export const Msg$isSetColor = (value) => value instanceof SetColor;
export const Msg$SetColor$0 = (value) => value[0];

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n";

/**
 * Your app's public address, once you've deployed it in Problem 13, such as
 * "https://your-username.github.io/animator/".
 */
export const public_url = "https://aditya-patra.github.io/";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = false;

/**
 * A link to your video from Problem 14, which anyone with the link can watch.
 */
export const video_url = "https://drive.google.com/file/d/1C4Ca2294eJdVvUh5aVUrw375gQYpvFBq/view?usp=sharing";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = false;

export function init(_) {
  let library = $data.load();
  let source = $data.source_of(library, library.selected);
  return [
    new Model(source, true, "", 10, 1.0, "#ffffff", library),
    $effect.batch(
      listPrepend(
        $editor.mount(source, (var0) => { return new SetCode(var0); }),
        listPrepend(
          $effect.from((dispatch) => { return dispatch(new SetCode(source)); }),
          listPrepend(
            $effect.from((_) => { return $render.set_speed(1.0); }),
            $List$Empty$const,
          ),
        ),
      ),
    ),
  ];
}

function run_source(shape_slider, source) {
  let $ = $parser.parse_program(source, $builtins.global_frame());
  if ($ instanceof Ok) {
    let program = $[0];
    let _pipe = $drawing.try_draw(shape_slider, program);
    return $result.map_error(_pipe, $errors.error_message);
  } else {
    return $;
  }
}

function show(shape_slider, source, line_color) {
  let $ = run_source(shape_slider, source);
  if ($ instanceof Ok) {
    let paths = $[0];
    $render.set_drawing(
      $list.map(
        paths,
        (path) => { return $render.render_path(path, line_color); },
      ),
    );
    return "";
  } else {
    let msg = $[0];
    $render.set_drawing($List$Empty$const);
    return msg;
  }
}

function open_drawing(model, library) {
  $data.save(library);
  let source = $data.source_of(library, library.selected);
  return [
    new Model(
      source,
      model.code_open,
      show(model.shape_slider, source, model.line_color),
      model.shape_slider,
      model.speed,
      model.line_color,
      library,
    ),
    $editor.mount(source, (var0) => { return new SetCode(var0); }),
  ];
}

export function update(model, msg) {
  if (msg instanceof SetCode) {
    let text = msg[0];
    let library = $data.set_source(model.library, model.library.selected, text);
    $data.save(library);
    return [
      new Model(
        text,
        model.code_open,
        show(model.shape_slider, text, model.line_color),
        model.shape_slider,
        model.speed,
        model.line_color,
        library,
      ),
      $effect.none(),
    ];
  } else if (msg instanceof SetShapeSlider) {
    let value = msg[0];
    return [
      new Model(
        model.source,
        model.code_open,
        show(value, model.source, model.line_color),
        value,
        model.speed,
        model.line_color,
        model.library,
      ),
      $effect.none(),
    ];
  } else if (msg instanceof SetSpeed) {
    let value = msg[0];
    $render.set_speed(value);
    return [
      new Model(
        model.source,
        model.code_open,
        model.output,
        model.shape_slider,
        value,
        model.line_color,
        model.library,
      ),
      $effect.none(),
    ];
  } else if (msg instanceof SelectDrawing) {
    let name = msg[0];
    if (name === "") {
      let $ = $data.prompt_drawing_name();
      if ($ === "") {
        return [model, $effect.none()];
      } else {
        let new_name = $;
        return open_drawing(
          model,
          $data.add_drawing(model.library, new_name, default_code),
        );
      }
    } else {
      return open_drawing(
        model,
        (() => {
          let _record = model.library;
          return new $data.Library(_record.drawings, name);
        })(),
      );
    }
  } else if (msg instanceof SetColor) {
    let value = msg[0];
    return [
      new Model(
        model.source,
        model.code_open,
        show(model.shape_slider, model.source, value),
        model.shape_slider,
        model.speed,
        value,
        model.library,
      ),
      $effect.none(),
    ];
  } else {
    return [
      new Model(
        model.source,
        !model.code_open,
        model.output,
        model.shape_slider,
        model.speed,
        model.line_color,
        model.library,
      ),
      $effect.none(),
    ];
  }
}

function view_color_input(model) {
  return $html.div(
    $List$Empty$const,
    listPrepend(
      $html.label(
        $List$Empty$const,
        listPrepend($html.text("Line color (hex)"), $List$Empty$const),
      ),
      listPrepend(
        $html.input(
          listPrepend(
            $attr.attribute("type", "text"),
            listPrepend(
              $attr.attribute("placeholder", "#ffffff"),
              listPrepend(
                $attr.attribute("maxlength", "7"),
                listPrepend(
                  $attr.attribute("value", model.line_color),
                  listPrepend(
                    $attr.attribute("data-test-id", "line-color-input"),
                    listPrepend(
                      $event.on_input((var0) => { return new SetColor(var0); }),
                      $List$Empty$const,
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
        $List$Empty$const,
      ),
    ),
  );
}

function view_option(value, label, selected) {
  return $element.element(
    "option",
    listPrepend(
      $attr.attribute("value", value),
      listPrepend($attr.selected(selected), $List$Empty$const),
    ),
    listPrepend($html.text(label), $List$Empty$const),
  );
}

function view_drawing_select(model) {
  let options = $list.map(
    model.library.drawings,
    (drawing) => {
      return view_option(
        drawing[0],
        drawing[0],
        drawing[0] === model.library.selected,
      );
    },
  );
  return $html.select(
    listPrepend(
      $attr.attribute("data-test-id", "drawing-select"),
      listPrepend(
        $event.on_input((var0) => { return new SelectDrawing(var0); }),
        $List$Empty$const,
      ),
    ),
    $list.append(
      options,
      listPrepend(view_option("", "New drawing…", false), $List$Empty$const),
    ),
  );
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.class$("icon-btn reveal-code"),
        listPrepend(
          $attr.attribute("title", "Show code"),
          listPrepend($event.on_click(Msg$ToggleCode$const), $List$Empty$const),
        ),
      ),
      listPrepend($html.text("⟩"), $List$Empty$const),
    );
  }
}

function view_anim(model) {
  return $html.div(
    listPrepend($attr.class$("canvas-area"), $List$Empty$const),
    listPrepend(
      view_reveal_code(model),
      listPrepend(
        view_drawing_select(model),
        listPrepend(
          view_color_input(model),
          listPrepend(
            $html.div(
              $List$Empty$const,
              listPrepend(
                $html.label(
                  $List$Empty$const,
                  listPrepend($html.text("Shape slider"), $List$Empty$const),
                ),
                listPrepend(
                  $html.input(
                    listPrepend(
                      $attr.attribute("type", "range"),
                      listPrepend(
                        $attr.attribute("min", "0"),
                        listPrepend(
                          $attr.attribute("max", "100"),
                          listPrepend(
                            $attr.attribute("step", "1"),
                            listPrepend(
                              $attr.attribute(
                                "value",
                                $int.to_string(model.shape_slider),
                              ),
                              listPrepend(
                                $attr.attribute("data-test-id", "shape-slider"),
                                listPrepend(
                                  $event.on_input(
                                    (value) => {
                                      let $ = $int.parse(value);
                                      if ($ instanceof Ok) {
                                        let number = $[0];
                                        return new SetShapeSlider(number);
                                      } else {
                                        return new SetShapeSlider(
                                          model.shape_slider,
                                        );
                                      }
                                    },
                                  ),
                                  $List$Empty$const,
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                  $List$Empty$const,
                ),
              ),
            ),
            listPrepend(
              $html.div(
                $List$Empty$const,
                listPrepend(
                  $html.label(
                    $List$Empty$const,
                    listPrepend(
                      $html.text("Animation speed"),
                      $List$Empty$const,
                    ),
                  ),
                  listPrepend(
                    $html.input(
                      listPrepend(
                        $attr.attribute("type", "range"),
                        listPrepend(
                          $attr.attribute("min", "-5"),
                          listPrepend(
                            $attr.attribute("max", "5"),
                            listPrepend(
                              $attr.attribute("step", "1"),
                              listPrepend(
                                $attr.attribute(
                                  "value",
                                  $float.to_string(model.speed),
                                ),
                                listPrepend(
                                  $attr.attribute(
                                    "data-test-id",
                                    "speed-slider",
                                  ),
                                  listPrepend(
                                    $event.on_input(
                                      (value) => {
                                        let $ = $int.parse(value);
                                        if ($ instanceof Ok) {
                                          let number = $[0];
                                          return new SetSpeed(
                                            $int.to_float(number),
                                          );
                                        } else {
                                          let $1 = $float.parse(value);
                                          if ($1 instanceof Ok) {
                                            let number = $1[0];
                                            return new SetSpeed(number);
                                          } else {
                                            return new SetSpeed(model.speed);
                                          }
                                        }
                                      },
                                    ),
                                    $List$Empty$const,
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                    $List$Empty$const,
                  ),
                ),
              ),
              listPrepend(
                $html.canvas(
                  listPrepend(
                    $attr.class$("canvas"),
                    listPrepend(
                      $attr.attribute("id", "animation-canvas"),
                      $List$Empty$const,
                    ),
                  ),
                ),
                listPrepend(
                  $html.pre(
                    listPrepend($attr.class$("output"), $List$Empty$const),
                    listPrepend($html.text(model.output), $List$Empty$const),
                  ),
                  $List$Empty$const,
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    listPrepend($attr.class$(app_class), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-col"), $List$Empty$const),
        listPrepend($editor.view_panel(Msg$ToggleCode$const), $List$Empty$const),
      ),
      listPrepend(view_anim(model), $List$Empty$const),
    ),
  );
}

export function main() {
  let app = $lustre.application(init, update, view);
  let $ = $lustre.start(app, "#app", undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      338,
      "main",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 10701,
        end: 10750,
        pattern_start: 10712,
        pattern_end: 10717
      }
    )
  }
  return undefined;
}
