#!/bin/bash
set -e

KEY="${STRIPE_SECRET_KEY:?Set STRIPE_SECRET_KEY in your environment}"
API="https://api.stripe.com/v1"

create_product() {
  local name="$1"
  local description="$2"
  curl -s "$API/products" -u "$KEY:" \
    -d "name=$name" \
    -d "description=$description" \
    | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])"
}

create_price() {
  local product_id="$1"
  local amount="$2"
  local nickname="$3"
  curl -s "$API/prices" -u "$KEY:" \
    -d "product=$product_id" \
    -d "unit_amount=$amount" \
    -d "currency=usd" \
    -d "nickname=$nickname" \
    | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])"
}

echo "{"

# Signature Blends (small/large)
for entry in \
  "sb-clear-it-out|Clear It Out|A powerful respiratory and digestive support blend crafted to help your body clear and reset naturally.|9|16" \
  "sb-cooling-bloom|Cooling Bloom|A vibrant floral-fruit infusion to soothe inflammation, support hormonal balance, and refresh the senses.|9|16" \
  "sb-slim-balance|Slim Balance|A grounding metabolic-support blend to aid digestion, reduce bloating, and restore balance from within.|9|16" \
  "bs-moonlit-bloom|Moonlit Bloom|A dreamy floral bath tea to soften skin, calm the nervous system, and ease you into deep rest.|9|17" \
  "bs-melt-mode|Melt Mode Mineral|Mineral-rich formula designed to ease sore muscles, reduce inflammation, and deeply relax the body.|9|17" \
  "bs-velvet-petal|Velvet Petal|A luxurious milk bath blend for ultra-soft skin, a radiant glow, and a truly indulgent soak ritual.|9|17"
do
  IFS='|' read -r id name desc small large <<< "$entry"
  pid=$(create_product "$name" "$desc")
  small_price=$(create_price "$pid" $((small * 100)) "Small")
  large_price=$(create_price "$pid" $((large * 100)) "Large")
  echo "  \"$id\": { \"product\": \"$pid\", \"small\": \"$small_price\", \"large\": \"$large_price\" },"
done

# Kits & Bundles (single price)
for entry in \
  "kit-tea-lover|Tea Lover's Kit|The perfect starter kit for the herbal tea enthusiast. Three signature blend tubes, a tea infuser, honey sticks, and a brewing guide.|25" \
  "kit-bath-ritual|Bath Ritual Kit|Three curated bath soak tubes with everything you need for a true self-care ritual at home.|34" \
  "kit-ritual-reset|Ritual Reset Kit|The ultimate wellness reset, combining tea and bath rituals in one beautifully curated kit.|29" \
  "bundle-sampler|Tea & Soak Sampler Bundle|1 Small Signature Blend + 1 Small Bath & Soak Blend, the perfect introduction to the full Bell G Blends experience.|16" \
  "bundle-two-large|Any 2 Large Signature Blends|Pick any two large signature blend pouches and save. Mix and match your two favorite blends.|30" \
  "bundle-all-kits|All 3 Kits Bundle|Get all three kits, Tea Lover's, Bath Ritual, and Ritual Reset, in one ultimate wellness bundle.|49"
do
  IFS='|' read -r id name desc price <<< "$entry"
  pid=$(create_product "$name" "$desc")
  price_id=$(create_price "$pid" $((price * 100)) "")
  echo "  \"$id\": { \"product\": \"$pid\", \"price\": \"$price_id\" },"
done

echo "  \"_end\": null"
echo "}"
