"""One company, one name. Ads spell the same company several ways."""
import re
SAME = {
 "camber fka juniper":"Camber","juniper":"Camber","camber":"Camber","norm":"Norm AI","norm ai":"Norm AI","norm is building ai that understands regulations for regulat":"Norm AI",
 "extend":"Extend","weave bio":"Weave Bio","weave platform":"Weave Bio","weave.bio":"Weave Bio","p2p.org — we’re hiring":"P2P.org","fully remote positions":"Community support platform (unnamed)","remote":"Community support platform (unnamed)",
 "hi all,":"Collections AI startup (unnamed)","we’re hiring for our servicing automation team @imprint!":"Imprint","[remote] expert software architect":"Unnamed company","london, newcastle and north uk":"Unnamed UK company","":"Formance",
 "layerfi":"Layer","layer":"Layer","campfire":"Campfire","ion":"ION","ro":"Ro","airwallex":"Airwallex","anchorage":"Anchorage Digital","baseten":"Baseten","basis-ai":"Basis","bounteous":"Bounteous","brigit":"Brigit","decagon":"Decagon","entrata":"Entrata","ether.fi":"ether.fi","extremenetworks":"Extreme Networks","gopuff":"Gopuff","greenlight":"Greenlight","harvey":"Harvey","homevision":"HomeVision","lemonade":"Lemonade","meesho":"Meesho","modal":"Modal","neon-health":"Neon Health","openai":"OpenAI","palantir":"Palantir","parker":"Parker","paytm":"Paytm","perplexity":"Perplexity","render":"Render","rogo":"Rogo","routefusion":"Routefusion","shakudo":"Shakudo","sierra":"Sierra","supabase":"Supabase","tennr":"Tennr","traba":"Traba","veeva":"Veeva","vise":"Vise","vooma":"Vooma","zoox":"Zoox","zopa":"Zopa","pear-vc":"Pear VC portfolio startups","gusto, inc.":"Gusto","axon":"Axon","doordash usa":"DoorDash","anduril industries":"Anduril","rocket lab corporation":"Rocket Lab","cail.io":"CAIL","p2p.org":"P2P.org","xeotek inc.":"Xeotek","risiq gmbh":"Risiq","oscilar.com":"Oscilar","rootly.com":"Rootly","yuma.ai":"Yuma AI","testdriver.ai":"TestDriver.ai","legacy-use.com":"legacy-use","via":"Via","riot games":"Riot Games","openai":"OpenAI","abridge":"Abridge",
 "duck-duck-go":"DuckDuckGo","withdaydream":"Daydream","creditgenie":"Credit Genie","schoolhouse-world":"Schoolhouse","eliseai":"EliseAI","nango":"Nango","deepl":"DeepL",
}
def canon(n):
    n = re.sub(r"\s+", " ", (n or "")).strip()
    if n.lower() in SAME: return SAME[n.lower()]
    if n.islower() and "." not in n: n = " ".join(w.capitalize() for w in re.split(r"[-_ ]", n))
    return n
def slug(n): return re.sub(r"[^a-z0-9]+", "-", n.lower()).strip("-")
