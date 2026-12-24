#!/bin/bash
# NEUTROFAM image asset generation — controlled concurrency (3 parallel jobs)
P="$(cd "$(dirname "$0")/.." && pwd)/public/images"
mkdir -p "$P/products" "$P/content"

JOBS_FILE=/tmp/nf-image-jobs.txt
: > "$JOBS_FILE"

add() {
  local name="$1"; local prompt="$2"; local size="$3"; local dir="$4"
  echo "$name|$prompt|$size|$dir" >> "$JOBS_FILE"
}

STYLE="professional product photography, studio lighting, soft light-gray seamless background, subtle reflection on surface, centered composition, chemical industry product shot, high quality, detailed, blank label"

# content images
add hero "Wide view of modern chemical research laboratory, scientists in white coats working with glass equipment, bright clean environment, teal and deep navy color accents, depth of field, professional photography, high quality" "1440x720" "$P/content"
add about-facility "Wide shot of modern chemical distribution warehouse interior with organized white drums and boxes, workers in safety vests, bright clean professional industrial photography, teal accents, high quality" "1344x768" "$P/content"
add cat-raw "Industrial warehouse shelves with stacked white chemical sacks and white plastic drums, clean modern warehouse, teal and navy tones, professional photography, high quality" "1152x864" "$P/content"
add cat-industrial "Modern chemical factory exterior with steel storage tanks and pipes, dusk lighting, professional industrial photography, high quality" "1152x864" "$P/content"
add cat-detergent "Detergent production line in modern factory, rows of filled white bottles of liquid detergent on conveyor belt, bright clean, professional photography, high quality" "1152x864" "$P/content"
add cat-personal "Cosmetic ingredient laboratory, white cream textures in glass beakers and professional equipment, bright clean environment, professional photography, high quality" "1152x864" "$P/content"
add cat-hygiene "Hand sanitizer gel bottles and hygiene products on clean production line, white and teal colors, modern facility, professional photography, high quality" "1152x864" "$P/content"
add cat-laboratory "Laboratory glassware, beakers and test tubes with clear liquids on white bench, bright modern laboratory, shallow depth of field, professional photography, high quality" "1152x864" "$P/content"
add blog-surfactant "Laboratory glassware with white foam bubbles and surfactant solution, macro photography, teal color tones, bright clean background, high quality" "1344x768" "$P/content"
add blog-sls-sles "Two laboratory beakers side by side with clear liquid and foam bubbles, comparison concept, clean minimal white background, professional photography, high quality" "1344x768" "$P/content"
add blog-safety "Safety equipment on laboratory table, protective gloves goggles and printed documents, safety concept, bright professional photography, high quality" "1344x768" "$P/content"
add blog-glycerin "Clear viscous liquid dripping from laboratory pipette into glass beaker, macro shot, bright laboratory background, professional photography, high quality" "1344x768" "$P/content"
add solutions-detergent "Row of finished detergent bottles soap bars and cleaning products on white surface, clean minimal, professional photography, high quality" "1152x864" "$P/content"
add solutions-cosmetic "White cosmetic cream jars and containers with ingredients on bright laboratory table, minimal clean, professional photography, high quality" "1152x864" "$P/content"
add solutions-industrial "Industrial pipes valves and chemical tanks in modern plant, teal navy tones, professional photography, high quality" "1152x864" "$P/content"
add quality-lab "Scientist hands in gloves examining clear liquid in erlenmeyer flask, bright modern laboratory, quality control concept, professional photography, high quality" "1152x864" "$P/content"

# product images
add p-sles "White 20 liter plastic jerry can container with blank label, $STYLE" "1024x1024" "$P/products"
add p-sls "White plastic drum container with blank label and white powder granules spilling slightly at base, $STYLE" "1024x1024" "$P/products"
add p-capb "Clear pale liquid in white 20 liter jerry can with blank label next to small laboratory flask, $STYLE" "1024x1024" "$P/products"
add p-glycerin "Clear viscous liquid in transparent laboratory glass bottle with blank white label, $STYLE" "1024x1024" "$P/products"
add p-citric-acid "White crystalline powder in open white industrial sack bag with small scoop, $STYLE" "1024x1024" "$P/products"
add p-sodium-hydroxide "White flakes in white industrial plastic sack with blank label and small steel scoop, $STYLE" "1024x1024" "$P/products"
add p-propylene-glycol "Clear liquid in white steel chemical drum with blank label, $STYLE" "1024x1024" "$P/products"
add p-carbomer "Fine white powder in laboratory wide-mouth jar next to white carton box, blank packaging, $STYLE" "1024x1024" "$P/products"
add p-xanthan-gum "Off-white powder in kraft paper sack with blank label, $STYLE" "1024x1024" "$P/products"
add p-edta "White crystalline powder in white plastic pail bucket with blank label and lid, $STYLE" "1024x1024" "$P/products"
add p-isopropyl-alcohol "Clear liquid in tall white plastic chemical drum with blank label and vent cap, $STYLE" "1024x1024" "$P/products"
add p-titanium-dioxide "Fine bright white pigment powder in white industrial bag with blank label, $STYLE" "1024x1024" "$P/products"
add p-sodium-benzoate "White granular powder in transparent laboratory jar with blank white label, $STYLE" "1024x1024" "$P/products"
add p-phenoxyethanol "Colorless liquid in white plastic canister with blank label and screw cap, $STYLE" "1024x1024" "$P/products"
add p-cetyl-alcohol "White waxy flakes in open white plastic bag with small steel bowl, $STYLE" "1024x1024" "$P/products"
add p-gms "White waxy beads in kraft paper sack with blank label and small scoop, $STYLE" "1024x1024" "$P/products"
add p-liquid-paraffin "Clear oily liquid in transparent gallon bottle with blank white label and white cap, $STYLE" "1024x1024" "$P/products"
add p-hand-sanitizer "Clear gel hand sanitizer in large white gallon bottle with pump dispenser, blank label, $STYLE" "1024x1024" "$P/products"
add p-hand-wash "Pearl white liquid soap in 20 liter white jerry can with blank label, $STYLE" "1024x1024" "$P/products"
add p-lab-water "Distilled water in transparent plastic gallon with blue cap and blank white label, $STYLE" "1024x1024" "$P/products"

run_job() {
  IFS='|' read -r name prompt size dir <<< "$1"
  local out="$dir/$name.png"
  if [ -f "$out" ] && [ $(stat -c%s "$out") -gt 20000 ]; then echo "SKIP $name"; return; fi
  for attempt in 1 2 3; do
    if z-ai image -p "$prompt" -o "$out" -s "$size" >/dev/null 2>&1 && [ -f "$out" ] && [ $(stat -c%s "$out") -gt 20000 ]; then
      echo "OK $name"; return
    fi
    echo "RETRY($attempt) $name"
    sleep 2
  done
  echo "FAIL $name"
}
export -f run_job

# Run with 3 concurrent jobs, preserving order
cat "$JOBS_FILE" | xargs -d '\n' -P 3 -I {} bash -c 'run_job "$@"' _ {}

echo "=== ALL DONE ==="
ls -la "$P/products" "$P/content" | tail -40
