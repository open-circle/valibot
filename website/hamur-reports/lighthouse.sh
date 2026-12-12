#!/bin/bash
export PATH=$HOME/node/bin:$PATH
cd ~/lh; mkdir -p out
for i in 1 2 3; do
 for p in / /guides/introduction/ /api/object/ /blog/ /playground/; do
  for s in mobile desktop; do
   for site in original=https://valibot.dev port=https://valibot-hamur.srvrun.workers.dev; do
    name=${site%%=*}; url=${site#*=}$p
    f="out/${name}$(echo $p | tr / _)${s}-$i.json"
    flag=""; [ $s = desktop ] && flag="--preset=desktop"
    ./node_modules/.bin/lighthouse "$url" $flag --output=json --output-path="$f" --quiet --chrome-flags="--headless=new --no-sandbox" --only-categories=performance,accessibility,best-practices,seo || echo "FAIL $f"
   done
  done
 done
done
echo DONE
