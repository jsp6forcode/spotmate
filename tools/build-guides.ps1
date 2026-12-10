# 검색용 안내 페이지 만들기: data/spots.json 에서 "종류 × 도시" 안내 페이지(guides/<slug>/index.html)와 sitemap.xml 을 만들어요.
# 앱(index.html)은 자바스크립트로 목록을 그려서 구글이 장소별 내용을 못 읽어요. 이 페이지들은 같은 데이터를 일반 HTML 글로 풀어 둔 거예요.
#   powershell -NoProfile -ExecutionPolicy Bypass -File tools/build-guides.ps1
# 평점·리뷰 수·리뷰 내용은 쓰지 않아요 (Google Places 약관). 아이 동반으로 확인된 곳(isKid)만 넣어요.
param(
  [int]$MinKindCity = 3,     # 종류×도시 페이지에 필요한 최소 장소 수
  [int]$MinCity = 6,         # 도시 전체 페이지
  [int]$MinKind = 6,         # 종류 전체(메트로 밴쿠버) 페이지
  [int]$MinIndoorCity = 4    # 도시별 실내 장소 페이지
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$site = 'https://tinytripsvan.ca'
$today = (Get-Date).ToString('yyyy-MM-dd')
$enc = New-Object System.Text.UTF8Encoding($false)
function Esc($t) { [System.Net.WebUtility]::HtmlEncode([string]$t) }
function Slug($t) { ($t.ToLower() -replace '&', 'and' -replace '[^a-z0-9]+', '-').Trim('-') }

# index.html 의 KINDS 와 같은 순서·같은 규칙 (key, 단수 이름, 복수 이름(페이지 제목), 정규식)
$KINDS = @(
  @('water', 'Spray park', 'Spray parks and splash pads', 'spray park$|^spray|splash|wading|water ?park|water play'),
  @('play', 'Playground', 'Playgrounds', '(?<!indoor )playground|tot lot|adventure play'),
  @('rides', 'Rides & amusements', 'Rides and amusement parks', '(?<!rainbow )\bplayland\b|amusement park|(?<!fun )fun ?park|miniature railway|burnaby central railway'),
  @('indoorplay', 'Indoor play', 'Indoor play centres', 'indoor play(ground)?|play (centre|center|caf)|jungle|kidtropolis|play ?zone|fun ?land|bounce|fun centre'),
  @('gym', 'Kids gym', 'Kids gyms', 'gymnastics|parkour|kids gym|ninja|tumble|\bg force gym|my gym|movement centre|circus'),
  @('trampoline', 'Trampoline park', 'Trampoline parks', 'trampoline|extreme air'),
  @('active', 'Active play', 'Climbing and active play', 'climb|boulder|parkour|gymnastics|ninja|kids gym|\bair park'),
  @('games', 'Games', 'Games and activities', 'laser|escape|\bvr\b|go-kart|kart track|bowling'),
  @('minigolf', 'Mini golf', 'Mini golf', 'mini ?golf|mini putt'),
  @('arcade', 'Arcade & mini golf', 'Arcades and mini golf', 'arcade|claw|mini golf|mini putt'),
  @('golf', 'Golf', 'Golf', 'golf (cent(re|er)|course|club)|(?<!mini)golf$'),
  @('wheels', 'Bike & skate', 'Bike and skate parks', 'bike park|bike (skills|terrain)|bmx|pump ?track|skate ?park'),
  @('rec', 'Rec centre', 'Rec centres', 'recreation (&|and) arts cent'),
  @('arts', 'Arts & crafts', 'Arts and crafts', 'pottery|art studio|arts centre|(?<!& )cultural cent|craft|paint'),
  @('shop', 'Kids shop', 'Kids shops', '\btoys?\b|baby nook|book ?(store|shop)|kinder books'),
  @('library', 'Library', 'Libraries', 'librar(y|ies)'),
  @('pool', 'Pool', 'Swimming pools', 'pool|aquatic|swim'),
  @('rec', 'Rec centre', 'Rec centres', 'recreation|sports complex|community cent|leisure|ymca|family place|sportsplex'),
  @('mall', 'Shopping', 'Shopping centres', '\bikea\b|kids market|\bmall\b|park royal|metropolis|coquitlam centre|richmond centre|town centre(?! park)|tsawwassen mills|oakridge|lansdowne|shopping'),
  @('museum', 'Museum', 'Museums', 'olympic experience|farm museum'),
  @('rink', 'Ice rink', 'Ice rinks', 'ice rink|skating|arena|\bice\b|oval|canlan'),
  @('salmon', 'Salmon hatchery', 'Salmon hatcheries', 'hatchery'),
  @('birds', 'Wildlife & birds', 'Wildlife and bird watching', 'raptor|heron|\bbirds?\b|wildlife|sanctuary|\bfen\b|slough|polder|marshes|wetlands?'),
  @('pumpkin', 'Pumpkin patch', 'Pumpkin patches', 'pumpkin'),
  @('berry', 'Berry farm', 'Berry farms', 'berry farms?|u-pick berry'),
  @('aquarium', 'Aquarium', 'Aquariums', 'aquarium'),
  @('hologram', 'Hologram show', 'Hologram shows', 'hologram'),
  @('trail', 'Trail', 'Kid-friendly trails', 'biodiversity preserve'),
  @('park', 'Park', 'Parks', 'garden city'),
  @('farm', 'Farm & animals', 'Farms and animals', '\bfarms?\b|\bzoo\b|petting|animal'),
  @('museum', 'Museum', 'Museums', 'museum|gallery|science|planetarium|space cent|historic site|heritage village'),
  @('beach', 'Beach & lake', 'Beaches and lakes', 'beach|\blake\b'),
  @('garden', 'Garden', 'Gardens', 'garden|conservatory|arboretum'),
  @('trail', 'Trail', 'Kid-friendly trails', 'trail|hike|canyon|falls|lookout|mountain|forest|pathway'),
  @('park', 'Park', 'Parks', 'park')
)
function KindOf($s) {
  $head = ($s.summary -split ' with ')[0]
  foreach ($k in $KINDS) { if ($s.name -match $k[3]) { return $k } }
  foreach ($k in $KINDS) { if ($head -match $k[3]) { return $k } }
  return @('sight', 'Attraction', 'Attractions', '')
}
# 도시: area 에 도시 이름이 들어 있으면 그 도시, 없으면(동네 이름) 밴쿠버. 긴 이름부터 맞춰요 (Port Coquitlam > Coquitlam, North Vancouver > Vancouver)
$CITIES = 'Port Coquitlam', 'Port Moody', 'North Vancouver', 'West Vancouver', 'New Westminster', 'Pitt Meadows', 'Maple Ridge', 'White Rock', 'Abbotsford', 'Chilliwack', 'Coquitlam', 'Burnaby', 'Richmond', 'Surrey', 'Langley', 'Delta', 'Vancouver'
# 동네 이름이 다른 도시에 속하는 곳은 밴쿠버로 세지 않아요 (Tsawwassen은 Delta, Deep Cove는 North Vancouver, Horseshoe Bay는 West Vancouver). 도시 안내가 없는 곳(Squamish, Anmore)은 자기 이름으로 둬서 어느 도시 안내에도 안 들어가요
$CITY_ALIAS = @{ 'Tsawwassen' = 'Delta'; 'Deep Cove' = 'North Vancouver'; 'Horseshoe Bay' = 'West Vancouver'; 'Squamish' = 'Squamish'; 'Anmore' = 'Anmore' }
function CityOf($s) {
  foreach ($c in $CITIES) { if ($s.area -match [regex]::Escape($c)) { return $c } }
  foreach ($a in $CITY_ALIAS.Keys) { if ($s.area -match [regex]::Escape($a)) { return $CITY_ALIAS[$a] } }
  return 'Vancouver'
}

# 불러오기
$raw = Get-Content (Join-Path $root 'data/spots.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$all = if ($raw.spots) { $raw.spots } else { $raw }
# 월간 점검(refresh-reviews.ps1)에서 폐업하거나 기준에서 벗어난 곳은 앱에서 숨겨요. 안내·장소 페이지에서도 뺍니다
$inactive = @{}
$statusFile = Join-Path $root 'data/review-status.json'
if (Test-Path $statusFile) {
  $st = Get-Content $statusFile -Raw -Encoding UTF8 | ConvertFrom-Json
  if ($st.inactive) { foreach ($n in $st.inactive.PSObject.Properties.Name) { $inactive[$n] = $true } }
}
Write-Host "숨김(inactive) $($inactive.Count)곳"
$spots = foreach ($s in $all) {
  if ($inactive[$s.id]) { continue }
  if ($s.venue -or $s.notKid -or $s.cat -notin 'nature', 'city') { continue }
  if (-not ($s.kids -or $s.family -or $s.play)) { continue }
  $k = KindOf $s
  $ks = @($k[0]); if ($k[0] -ne 'water' -and $s.summary -match '\ba (spray park|splash pad)|\bspray park in summer|\bsplash area') { $ks += 'water' }; if ($k[0] -ne 'play' -and $s.summary -match '\ba(n adventure)? playground') { $ks += 'play' }
  [pscustomobject]@{ kinds = $ks; id = $s.id; name = $s.name; area = $s.area; city = (CityOf $s); kind = $k[0]; kindOne = $k[1]; kindPlural = $k[2]; summary = $s.summary; price = $s.price; time = $s.time; env = $s.env; gem = [bool]$s.gem; lat = $s.lat; lng = $s.lng; hours = $s.hours; weather = @($s.weather); tips = @($s.tips | Where-Object { $_ }) }
}
Write-Host "아이 동반 장소 $(@($spots).Count)곳"

# 종류별 안내용: 공원에 스프레이 파크·놀이터가 있으면 그 종류에도 한 번 더 넣어요 (spots 의 kinds)
$KP = @{}; foreach ($k in $KINDS) { if (-not $KP[$k[0]]) { $KP[$k[0]] = $k[2] } }
$rows = foreach ($s in $spots) { foreach ($kk in $s.kinds) { $c = $s.psobject.Copy(); $c.kind = $kk; $c.kindPlural = $KP[$kk]; $c } }

# 제목: 종류 이름에 이미 'Kid'가 들어 있으면 'for kids'를 또 붙이지 않아요 (Kids gyms for kids 같은 겹침 방지)
function KindHead($kp, $where) { if ($kp -match '^kid' -or "$kp $where".Length -gt 38) { "$kp $where" } else { "$kp $where for kids" } }
function Spots($n) { if ($n -eq 1) { '1 place' } else { "$n places" } }
# 만들 페이지 정하기
$pages =New-Object System.Collections.ArrayList
foreach ($g in $rows | Group-Object kind, city) {
  $f = $g.Group[0]
  if ($g.Count -ge $MinKindCity -and $f.kind -notin 'sight') {
    [void]$pages.Add([pscustomobject]@{ slug = Slug "$($f.kindPlural) $($f.city)"; title = "$(KindHead $f.kindPlural "in $($f.city)"): $(Spots $g.Count)"; h1 = (KindHead $f.kindPlural "in $($f.city)"); city = $f.city; kind = $f.kind; kindPlural = $f.kindPlural; spots = $g.Group })
  }
}
foreach ($g in $spots | Group-Object city) {
  if ($g.Count -ge $MinCity) { [void]$pages.Add([pscustomobject]@{ slug = Slug "places to take kids $($g.Name)"; title = "Places to take kids in $($g.Name): $($g.Count) things to do"; h1 = "Places to take kids in $($g.Name)"; city = $g.Name; kind = ''; kindPlural = ''; spots = $g.Group }) }
}
# 硫뷀듃濡?諛댁퓼踰??꾩껜: "places to take kids" 寃?됱슜. ?μ냼媛 ?덈Т 留롮븘??異붿쿇(gem) ?꾩＜ 30怨노쭔 ?ｊ퀬 ?꾩떆蹂??덈궡濡??댁뼱以섏슂
$gems = @($spots | Where-Object { $_.gem } | Select-Object -First 30)
if ($gems.Count -ge 6) { [void]$pages.Add([pscustomobject]@{ slug = 'places-to-take-kids-metro-vancouver'; title = 'Places to take kids in Metro Vancouver: top picks by city'; h1 = 'Places to take kids in Metro Vancouver'; city = ''; kind = ''; kindPlural = ''; spots = $gems }) }
foreach ($g in $rows | Group-Object kind) {
  $f = $g.Group[0]
  if ($g.Count -ge $MinKind -and $f.kind -notin 'sight') { [void]$pages.Add([pscustomobject]@{ slug = Slug "$($f.kindPlural) metro vancouver"; title = "$(KindHead $f.kindPlural "in Metro Vancouver"): $(Spots $g.Count)"; h1 = (KindHead $f.kindPlural "in Metro Vancouver"); city = ''; kind = $f.kind; kindPlural = $f.kindPlural; spots = $g.Group }) }
}
# "indoor places to take kids (near me)" 검색용: 놀이센터·도서관·박물관·수영장 등 실내(env=indoor) 장소를 도시별로 한데 묶어요
foreach ($g in $spots | Where-Object { $_.env -eq 'indoor' } | Group-Object city) {
  if ($g.Count -ge $MinIndoorCity) { [void]$pages.Add([pscustomobject]@{ slug = Slug "indoor places to take kids $($g.Name)"; title = "Indoor places to take kids in $($g.Name): $($g.Count) rainy day ideas"; h1 = "Indoor places to take kids in $($g.Name)"; city = $g.Name; kind = ''; kindPlural = 'indoor places'; spots = $g.Group }) }
}
$ind = @($spots | Where-Object { $_.env -eq 'indoor' })
if ($ind.Count -ge $MinKind) { [void]$pages.Add([pscustomobject]@{ slug = 'indoor-places-to-take-kids-metro-vancouver'; title = "Indoor places to take kids in Metro Vancouver: $($ind.Count) rainy day ideas"; h1 = 'Indoor places to take kids in Metro Vancouver'; city = ''; kind = ''; kindPlural = 'indoor places'; spots = $ind }) }
# 정렬·묶기 순서는 Windows(내 PC)와 Linux(GitHub Actions)가 달라서, 같은 데이터로 빌드해도 링크 순서가 바뀌어 파일 1,000개가 매번 달라졌어요.
# 문자열 비교는 항상 코드 값(Ordinal) 순서로 고정해요. key 는 겹치지 않는 문자열이어야 해요
function SortOrd($items, [scriptblock]$key) {
  $arr = [object[]]@($items); if ($arr.Count -lt 2) { return $arr }
  $keys = [string[]]@($arr | ForEach-Object { & $key $_ })
  # 제네릭 Sort<string, object>(keys, items, comparer): 이름이 같은 다른 오버로드는 keys 만 정렬해서 쓰면 안 돼요
  [Array]::Sort([string[]]$keys, [object[]]$arr, [Collections.Generic.Comparer[string]]::Create({ param($a, $b) [string]::CompareOrdinal($a, $b) }))
  $arr
}
# ConvertTo-Json 도 Windows PowerShell(5.1)과 PowerShell 7(Linux)이 ' < > & 를 다르게 써요 (' 대 '). 늘 같은 글자로 고정해요
function ConvertTo-Json {
  param([Parameter(ValueFromPipeline = $true)]$InputObject, [int]$Depth = 2, [switch]$Compress)
  process {
    $j = Microsoft.PowerShell.Utility\ConvertTo-Json -InputObject $InputObject -Depth $Depth -Compress:$Compress
    $j = $j -replace '\\u0027', "'" -replace '\\u0026', '&' -replace '\\u003c', '<' -replace '\\u003e', '>'
    $j -replace '<', '<' -replace '>', '>' -replace '&', '&'
  }
}
# 같은 주소가 두 번 생기면(종류 하나뿐인 도시 등) 앞의 것만 (먼저 나온 순서로 고르고, 주소 순서로 정렬)
$seenSlug = @{}
$pages = @(SortOrd @($pages | Where-Object { if ($seenSlug[$_.slug]) { $false } else { $seenSlug[$_.slug] = $true; $true } }) { param($p) $p.slug })
Write-Host "안내 페이지 $($pages.Count)개"

$css = @'
:root{--bg:#f7fafa;--fg:#14292b;--mut:#4a6366;--card:#fff;--line:#d5e3e4;--acc:#0f766e}
@media(prefers-color-scheme:dark){:root{--bg:#0e1b1c;--fg:#e4f1f1;--mut:#9db8ba;--card:#152729;--line:#27403f;--acc:#5eead4}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
main{max-width:760px;margin:0 auto;padding:20px 16px 48px}a{color:var(--acc)}
nav.top{font-size:14px;margin-bottom:12px}h1{font-size:26px;line-height:1.25;margin:4px 0 8px}p.lead{color:var(--mut);margin:0 0 20px}
.spot{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin:0 0 12px}
.spot h2{font-size:18px;margin:0 0 2px}.spot .meta{color:var(--mut);font-size:14px;margin:0 0 6px}.spot p{margin:0 0 8px}
.cta{display:inline-block;background:var(--acc);color:var(--bg);font-weight:600;text-decoration:none;border-radius:8px;padding:8px 14px;font-size:14px}
.related{margin-top:28px;font-size:15px}.related ul{padding-left:18px}footer{margin-top:32px;color:var(--mut);font-size:13px}
'@

# 패턴을 못 찾으면 멈춰요 (index.html 서식이 바뀌었는데 조용히 틀린 페이지가 수백 개 나가지 않게)
function Sub($text, $pattern, $value) {
  if (-not [regex]::IsMatch($text, $pattern, 'Singleline')) { throw "빌드 중단: index.html 에서 패턴을 못 찾았어요: $pattern" }
  [regex]::Replace($text, $pattern, { param($m) $value }, 'Singleline')
}
$shell = [IO.File]::ReadAllText((Join-Path $root 'index.html'), $enc)
# app.js 주소에 내용 해시(?v=)를 붙여요. app.js 가 바뀌면 주소가 바뀌어서 브라우저·CDN 이 옛 파일을 쓰지 않아요 (줄바꿈은 LF 로 맞춰 어디서 빌드해도 같은 값)
$appText = ([IO.File]::ReadAllText((Join-Path $root 'app.js'), $enc)) -replace "`r`n", "`n"
$sha = [Security.Cryptography.SHA1]::Create()
$ver = (($sha.ComputeHash($enc.GetBytes($appText)) | ForEach-Object { $_.ToString('x2') }) -join '').Substring(0, 8)
$appSrc = "/app.js?v=$ver"
$shellNew = Sub $shell '<script src="/app\.js[^"]*"></script>' "<script src=""$appSrc""></script>"
if ($shellNew -ne $shell) { [IO.File]::WriteAllText((Join-Path $root 'index.html'), $shellNew, $enc) }
$shell = $shellNew
# 종류별 맞는 나이: 앱(app.js)의 KINDS 에서 읽어요 (b 0–3, p 3–5, s 5–12)
$AGES = @{}
foreach ($ln in (Get-Content (Join-Path $root 'app.js') -Encoding UTF8)) {
  if ($ln -match "^\s*\['(\w+)',.*, '(?:kid|family|both)', '([bps]+)'") { if (-not $AGES[$matches[1]]) { $AGES[$matches[1]] = $matches[2] } }
}
function AgeText($codes) {
  $w = @(); if ($codes -match 'b') { $w += 'babies and toddlers (0–3)' }; if ($codes -match 'p') { $w += 'preschoolers (3–5)' }; if ($codes -match 's') { $w += 'school-age kids (5–12)' }
  if ($w.Count -le 1) { $w -join '' } else { ($w[0..($w.Count - 2)] -join ', ') + ' and ' + $w[-1] }
}
function NameList($arr, $max = 5) {
  $x = @($arr | Select-Object -First $max | ForEach-Object { $_.name })
  if ($x.Count -le 1) { return ($x -join '') }
  ($x[0..($x.Count - 2)] -join ', ') + ' and ' + $x[-1]
}
function Plural($n, $w) { if ($n -eq 1) { "$n $w" } else { "$n ${w}s" } }
$guideDir = Join-Path $root 'guides'
if (Test-Path $guideDir) { Remove-Item $guideDir -Recurse -Force }
New-Item -ItemType Directory $guideDir | Out-Null

function Related($p) {
  $r = @()
  if ($p.city) { $r += $pages | Where-Object { $_.city -eq $p.city -and $_.slug -ne $p.slug } | Select-Object -First 8 }
  if ($p.kind) { $r += $pages | Where-Object { $_.kind -eq $p.kind -and $_.slug -ne $p.slug } | Select-Object -First 8 }
  $seen = @{}
  $r | Where-Object { if ($seen[$_.slug]) { $false } else { $seen[$_.slug] = $true; $true } }
}

foreach ($p in $pages) {
  $list = @(SortOrd $p.spots { param($s) "$(if ($s.gem) { '0' } else { '1' })$($s.name.ToLowerInvariant())|$($s.id)" })
  $n = $list.Count
  $free = @($list | Where-Object { $_.price -match '^free' }).Count
  $indoor = @($list | Where-Object { $_.env -eq 'indoor' }).Count
  $where = if ($p.city) { "in $($p.city)" } else { 'across Metro Vancouver' }
  $what = if ($p.kindPlural) { $p.kindPlural.ToLower() } else { 'places' }
  $bits = @()
  $isIndoorPage = $p.slug -like 'indoor-*'
  if ($free) { $bits += $(if ($isIndoorPage) { "$free of them free" } else { "$free free" }) }
  if ($indoor -and -not $isIndoorPage) { $bits += "$indoor indoor" }
  $lead = if ($isIndoorPage) { "$(Plural $n 'indoor place') to take kids ${where}, good for rainy days: play centres, libraries, museums, pools and more for babies, toddlers and school-age kids." } else { "$(Plural $n 'kid-friendly place') ${where}: $what picked for families with babies, toddlers and school-age kids." }
  $lead += $(if ($bits) { " $($bits -join ', ')." } else { '' }) + ' Open any place in Tiny Trips for hours and what parents say.'
  # 검색 결과 설명문: 개수와 대표 장소 이름을 앞에, 무료·실내 수를 뒤에 (모든 페이지가 같은 문장으로 시작하지 않게)
  # 길면(검색 결과에서 잘려요) 이름을 3개에서 2개, 1개로 줄여요
  foreach ($k in 3, 2, 1) {
    $top = NameList $list $k
    $d1 = if ($isIndoorPage) { "Rainy day ideas: $n indoor places ${where} for kids, including $top." } elseif ($p.kindPlural) { "$n kid-friendly places ${where}: $what, including $top." } else { "$n places to take kids ${where}, including $top." }
    $desc = ($d1 + $(if ($bits) { " $($bits -join ', ')." } else { '' }) + ' Hours and what parents say for each.') -replace '\s+', ' '
    if ($desc.Length -le 165) { break }
  }
  if ($desc.Length -gt 300) { $desc = $desc.Substring(0, 297) + '...' }
  $url = "$site/guides/$($p.slug)/"
  $items = for ($i = 0; $i -lt $n; $i++) { [ordered]@{ '@type' = 'ListItem'; position = $i + 1; name = $list[$i].name; url = "$site/spots/$($list[$i].id)/" } }
  $ld = ([ordered]@{ '@context' = 'https://schema.org'; '@type' = 'ItemList'; name = $p.h1; url = $url; numberOfItems = $n; itemListElement = @($items) } | ConvertTo-Json -Depth 5 -Compress) -replace '</', '<\/'
  # 방문자에게는 진짜 앱(index.html 껍데기)이 뜨고, 이 안내 글은 앱 아래쪽(#seo-static)에 남아요. 구글은 같은 글을 그대로 읽어요
  $L = 'underline text-violet-700 dark:text-violet-300'
  $sb = New-Object System.Text.StringBuilder
  foreach ($s in $list) {
    $meta = @($s.area, $(if ($s.price) { $s.price }), $(if ($s.time) { $s.time }), $(if ($s.env) { (Get-Culture).TextInfo.ToTitleCase($s.env) })) | Where-Object { $_ }
    [void]$sb.AppendLine("<div class=""rounded-xl border border-slate-200 dark:border-slate-700 p-3 mb-3""><h2 class=""font-bold text-base text-slate-900 dark:text-slate-100"">$(Esc $s.name)</h2><p class=""text-xs mb-1"">$(Esc ($meta -join ' · '))</p><p class=""mb-2"">$(Esc $s.summary)</p><a class=""$L"" href=""/spots/$(Esc $s.id)/"">Hours &amp; tips</a></div>")
  }
  $rel = Related $p
  $relHtml = if ($rel) { '<div class="mt-6"><strong>More guides</strong><ul class="list-disc pl-5 mt-1">' + (($rel | ForEach-Object { "<li><a class=""$L"" href=""/guides/$($_.slug)/"">$(Esc $_.h1)</a></li>" }) -join '') + '</ul></div>' } else { '' }
  # 본문 보강: 데이터에서 계산한 "빠른 답변" (무료·실내·시간·나이). 데이터에 없는 말은 쓰지 않아요
  $freeL = @($list | Where-Object { $_.price -match '^free' })
  $inL = @($list | Where-Object { $_.env -eq 'indoor' })
  $gemL = @($list | Where-Object { $_.gem })
  $topTime = (SortOrd @($list | Where-Object { $_.time } | Group-Object time) { param($g) ('{0:D6}' -f (999999 - $g.Count)) + $g.Name } | Select-Object -First 1)
  $QA = New-Object System.Collections.ArrayList
  if ($gemL.Count) { [void]$QA.Add(@("Which $what $where are worth a special trip?", "Tiny Trips marks $(NameList $gemL 4) as $(if ($gemL.Count -eq 1) { 'a standout place' } else { 'standout places' }).")) }
  if ($freeL.Count -eq $n -and $n -gt 1) { [void]$QA.Add(@("Are there free $what ${where}?", "Yes. All $n places on this list are free to visit.")) }
  elseif ($freeL.Count) { [void]$QA.Add(@("Are there free $what ${where}?", "Yes. $($freeL.Count) of the $n are free, including $(NameList $freeL 5).")) }
  else { [void]$QA.Add(@("Are there free $what ${where}?", "Most of these charge admission. Each listing in the app shows the price range.")) }
  if ($inL.Count -eq $n -and $n -gt 1) { [void]$QA.Add(@("What is good on a rainy day ${where}?", "All $n places on this list are indoors, so they work in any weather.")) }
  elseif ($inL.Count) { [void]$QA.Add(@("What is good on a rainy day ${where}?", "Indoor options on this list: $(NameList $inL 5).")) }
  else { [void]$QA.Add(@("What is good on a rainy day ${where}?", "These places are mostly outdoors. For wet days, open the Indoor filter in the app or see the indoor play guides.")) }
  if ($p.kind -and $AGES[$p.kind]) { [void]$QA.Add(@("What ages are $what $where good for?", "They suit $(AgeText $AGES[$p.kind]).")) }
  if ($topTime) { [void]$QA.Add(@("How long should we plan for?", "Most visits here take about $($topTime.Name). Each listing shows its own time.")) }
  # "places to take kids near me" 같은 검색 (2026-11-19, 사용자): 도시 전체·실내 페이지에 사람들이 실제로 치는 말로 묻고 답해요. 앱이 정말 하는 일만 적어요 (Near me = 거리순, 오늘 시간·날씨·행사)
  if (-not $p.kind) {
    $placeWord = if ($p.city) { $p.city } else { 'Metro Vancouver' }
    $picks = if ($gemL.Count) { $gemL } else { $list }
    if ($isIndoorPage) {
      [void]$QA.Add(@("Where can kids play indoors near me in ${placeWord}?", "Indoor picks in $placeWord include $(NameList $picks 4). Open Tiny Trips, turn on Indoor and tap Near me to sort them by distance from where you are."))
    } else {
      [void]$QA.Add(@("What are good places to take kids near me in ${placeWord}?", "Popular picks in $placeWord include $(NameList $picks 4). Open Tiny Trips and tap Near me to sort all $n places by distance from where you are."))
      [void]$QA.Add(@("What can we do with kids in $placeWord this weekend?", "Tiny Trips shows each place's hours for the day you pick, the weather and family events and markets that weekend, so you can see what is open before you go."))
    }
  }
  # 소개글: 데이터로 계산한 문장만 써요 (동네 분포, 가격, 날씨, 나이, 대표 장소). 페이지마다 문장 틀을 조금씩 달리해요
  $intro = New-Object System.Collections.ArrayList
  $areaG = @(SortOrd @($list | Where-Object { $_.area } | Group-Object area) { param($g) ('{0:D6}' -f (999999 - $g.Count)) + $g.Name })
  $topAreas = @($areaG | Select-Object -First 4 | ForEach-Object { $_.Name })
  $cityWord = if ($p.city) { $p.city } else { 'Metro Vancouver' }
  if ($p.kind -and $n -ge 2) {
    $one = $p.kindPlural.ToLower()
    $s1 = "Looking for $one ${where}? Tiny Trips lists $n that parents can actually use with kids, from $(NameList $list 3) to smaller neighbourhood options."
    if ($topAreas.Count -ge 2 -and $p.city) { $s1 += " They are spread across $(NameList ($topAreas | ForEach-Object { [pscustomobject]@{ name = $_ } }) 4), so there is usually one close to home." }
    [void]$intro.Add($s1)
  } elseif ($isIndoorPage) {
    [void]$intro.Add("Looking for indoor places to take kids near you ${where}? When it rains, is too hot or too cold, these $n indoor places keep kids busy: $(NameList $list 4) and more. Each one is checked for kids, with the hours and what parents say inside the app.")
  } else {
    [void]$intro.Add("Looking for places to take kids near you $where, or things to do with kids this weekend? These $n kid-friendly places cover playgrounds, parks, indoor play and more, including $(NameList $list 4).")
  }
  if ($p.kind -and $AGES[$p.kind]) { [void]$intro.Add("This kind of place suits $(AgeText $AGES[$p.kind]), so check each listing for the best age and how long a visit usually takes.") }
  if ($gemL.Count) { [void]$intro.Add("Standouts worth a special trip: $(NameList $gemL 4).") }
  $introHtml = (($intro | ForEach-Object { "<p class=""mb-3"">$(Esc $_)</p>" }) -join '')
  $qaHtml = $introHtml + '<h2 class="font-bold text-base mt-6 mb-2 text-slate-900 dark:text-slate-100">Quick answers</h2>' + (($QA | ForEach-Object { "<h3 class=""font-semibold mt-3 text-slate-900 dark:text-slate-100"">$(Esc $_[0])</h3><p class=""mb-1"">$(Esc $_[1])</p>" }) -join '')
  $faq = ([ordered]@{ '@context' = 'https://schema.org'; '@type' = 'FAQPage'; mainEntity = @($QA | ForEach-Object { [ordered]@{ '@type' = 'Question'; name = $_[0]; acceptedAnswer = [ordered]@{ '@type' = 'Answer'; text = $_[1] } } }) } | ConvertTo-Json -Depth 6 -Compress) -replace '</', '<\/'
  $body = "<nav class=""mb-2""><a class=""$L"" href=""/"">Tiny Trips</a> › <a class=""$L"" href=""/guides/"">Guides</a></nav><h1 class=""font-brand text-2xl md:text-3xl font-extrabold mb-2 text-slate-900 dark:text-slate-100"">$(Esc $p.h1)</h1><p class=""mb-4"">$(Esc $lead)</p>" + $qaHtml + "<h2 class=""font-bold text-base mt-6 mb-2 text-slate-900 dark:text-slate-100"">All places</h2>" + $sb.ToString() + $relHtml + "<p class=""mt-6 text-xs"">Details change, so check the official site before you go.</p>"
  $body = "<details><summary class=""cursor-pointer select-none font-semibold text-slate-500 dark:text-slate-400"">About this guide: $(Esc $p.h1)</summary><div class=""mt-3"">" + $body + "</div></details>"
  $html = $shell
  $html = Sub $html '<title>[^<]*</title>' "<title>$(Esc $(if (($p.title.Length + 13) -le 68) { "$($p.title) | Tiny Trips" } else { $p.title }))</title>"
  $html = Sub $html '<link rel="canonical" href="[^"]*">' "<link rel=""canonical"" href=""$url"">"
  $html = Sub $html '<meta name="description" content="[^"]*">' "<meta name=""description"" content=""$(Esc $desc)"">"
  $html = Sub $html '<meta property="og:title" content="[^"]*">' "<meta property=""og:title"" content=""$(Esc $p.title)"">"
  $html = Sub $html '<meta property="og:description" content="[^"]*">' "<meta property=""og:description"" content=""$(Esc $desc)"">"
  $html = Sub $html '<meta property="og:url" content="[^"]*">' "<meta property=""og:url"" content=""$url"">"
  $html = Sub $html '<meta name="twitter:title" content="[^"]*">' "<meta name=""twitter:title"" content=""$(Esc $p.title)"">"
  $html = Sub $html '<meta name="twitter:description" content="[^"]*">' "<meta name=""twitter:description"" content=""$(Esc $desc)"">"
  $html = Sub $html '<!--seo-start-->.*<!--seo-end-->' "<!--seo-start-->$body<!--seo-end-->"
  # 앱이 이 안내에 실린 장소만 보여주게 (메트로 전체 추천 모음은 일부만 실려서 제외)
  if ($p.city -or $p.kind -or $p.slug -like 'indoor-*') {
    $allIndoor = $list.Count -gt 1 -and @($list | Where-Object { $_.env -ne 'indoor' }).Count -eq 0
    $g = ([ordered]@{ title = $p.h1; ids = @($list | ForEach-Object { $_.id }); indoor = $allIndoor; city = [string]$p.city } | ConvertTo-Json -Compress) -replace '</', '<\/'
    $html = Sub $html '<script src="/app.js[^"]*"></script>' "<script>window.GUIDE=$g</script><script src=""$appSrc""></script>"
  }  $html = Sub $html '</head>' "<script type=""application/ld+json"">$ld</script><script type=""application/ld+json"">$faq</script>`n</head>"
  $dir = Join-Path $guideDir $p.slug
  New-Item -ItemType Directory $dir | Out-Null
  [IO.File]::WriteAllText((Join-Path $dir 'index.html'), $html, $enc)
}

# 장소별 페이지 (spots/<id>/): 구글이 장소마다 따로 색인해요. 방문자에게는 앱이 뜨고 그 장소 모달이 바로 열려요
$spotDir = Join-Path $root 'spots'
if (Test-Path $spotDir) { Remove-Item $spotDir -Recurse -Force }
New-Item -ItemType Directory $spotDir | Out-Null
$guideOf = @{}   # 장소 id -> 그 장소가 실린 안내 페이지들
foreach ($p in $pages) { if ($p.slug -like 'places-to-take-kids-metro*') { continue }; foreach ($s in $p.spots) { if (-not $guideOf[$s.id]) { $guideOf[$s.id] = New-Object System.Collections.ArrayList }; [void]$guideOf[$s.id].Add($p) } }
foreach ($s in $spots) {
  $L = 'underline text-violet-700 dark:text-violet-300'
  $surl = "$site/spots/$($s.id)/"
  $meta = @($s.area, $(if ($s.price) { $s.price }), $(if ($s.time) { $s.time }), $(if ($s.env) { (Get-Culture).TextInfo.ToTitleCase($s.env) })) | Where-Object { $_ }
  $title = "$($s.name) with kids: $($s.area)"
  $sfacts = (@($(if ($s.kind -ne 'sight') { $s.kindOne }), $(if ($s.price) { $s.price }), $(if ($s.time) { $s.time })) | Where-Object { $_ }) -join ', '
  $sdesc = (("$($s.name) in $($s.area): $($s.summary.TrimEnd('.')). $(if ($sfacts) { "$sfacts. " })Hours and tips for families.") -replace '\s+', ' ')
  if ($sdesc.Length -gt 300) { $sdesc = $sdesc.Substring(0, 297) + '...' }
  $more = @($guideOf[$s.id] | Select-Object -First 6)
  $moreHtml = if ($more) { '<div class="mt-4"><strong>Guides with this place</strong><ul class="list-disc pl-5 mt-1">' + (($more | ForEach-Object { "<li><a class=""$L"" href=""/guides/$($_.slug)/"">$(Esc $_.h1)</a></li>" }) -join '') + '</ul></div>' } else { '' }
  # 장소 본문: 데이터에 있는 것만 문장으로 풀어요 (종류, 가격, 시간, 날씨, 나이, 영업시간, 가까운 곳)
  $kindLow = if ($s.kind -eq 'sight') { 'place' } else { $s.kindOne.ToLower() }
  $para = New-Object System.Collections.ArrayList
  $p1 = "$($s.name) is a $kindLow in $($s.area)$(if ($s.city -and $s.area -ne $s.city -and $s.area -notmatch [regex]::Escape($s.city)) { ", $($s.city)" })"
  $p1 += $(if ($s.price -match '^free') { ' that is free to visit' } elseif ($s.price) { " with a typical cost of $($s.price)" } else { '' })
  $p1 += $(if ($s.time) { ", and families usually spend about $($s.time) here." } else { '.' })
  [void]$para.Add($p1)
  if ($s.summary) { [void]$para.Add("$($s.summary.TrimEnd('.')).") }
  $fit = @()
  if ($s.env -eq 'indoor') { $fit += 'It is indoors, so it works in rain, heat or cold.' }
  elseif ($s.weather -contains 'rain') { $fit += 'It is mostly outdoors but still workable in light rain.' }
  elseif ($s.weather -contains 'sunny' -and $s.weather -notcontains 'cloudy') { $fit += 'It is best on a dry, sunny day.' }
  elseif ($s.env -eq 'outdoor') { $fit += 'It is outdoors, so it is best on a dry day; bring layers.' }
  if ($s.kind -and $AGES[$s.kind]) { $fit += "It suits $(AgeText $AGES[$s.kind])." }
  if ($fit) { [void]$para.Add(($fit -join ' ')) }
  $hrs = [string]$s.hours
  if ($hrs -eq 'sunrise-sunset') { [void]$para.Add('Hours: open from sunrise to sunset.') }
  elseif ($hrs -match '^24/7$') { [void]$para.Add('Hours: open 24 hours.') }
  elseif ($hrs) { [void]$para.Add("Hours: $hrs.") }
  if (@($s.tips).Count) { [void]$para.Add("Parent tip: $((@($s.tips) | Select-Object -First 2) -join ' ')") }
  $near = @()
  if ($null -ne $s.lat -and $null -ne $s.lng) {
    $near = @(SortOrd @($spots | Where-Object { $_.id -ne $s.id -and $null -ne $_.lat -and $null -ne $_.lng -and ([math]::Abs($_.lat - $s.lat) -lt 0.03) -and ([math]::Abs($_.lng - $s.lng) -lt 0.045) }) { param($o) ('{0:D9}' -f [int]((([double]$o.lat - $s.lat) * 111) * (([double]$o.lat - $s.lat) * 111) * 1000 + (([double]$o.lng - $s.lng) * 73) * (([double]$o.lng - $s.lng) * 73) * 1000)) + $o.id } | Select-Object -First 4)
  }
  $nearHtml = if ($near) { '<div class="mt-4"><strong>Nearby with kids</strong><ul class="list-disc pl-5 mt-1">' + (($near | ForEach-Object { "<li><a class=""$L"" href=""/spots/$(Esc $_.id)/"">$(Esc $_.name)</a>$(if ($_.kindOne -and $_.kind -ne 'sight') { " ($(Esc $_.kindOne.ToLower()))" })</li>" }) -join '') + '</ul></div>' } else { '' }
  $paraHtml = (($para | ForEach-Object { "<p class=""mb-2"">$(Esc $_)</p>" }) -join '')
  $sbody = "<details><summary class=""cursor-pointer select-none font-semibold text-slate-500 dark:text-slate-400"">About $(Esc $s.name)</summary><div class=""mt-3""><nav class=""mb-2""><a class=""$L"" href=""/"">Tiny Trips</a> › <a class=""$L"" href=""/guides/"">Guides</a></nav><h1 class=""font-brand text-2xl md:text-3xl font-extrabold mb-2 text-slate-900 dark:text-slate-100"">$(Esc $s.name)</h1><p class=""text-xs mb-1"">$(Esc ($meta -join ' · '))</p>$paraHtml$nearHtml$moreHtml<p class=""mt-4 text-xs"">Details change, so check the official site before you go.</p></div></details>"
  $sld = ([ordered]@{ '@context' = 'https://schema.org'; '@type' = 'TouristAttraction'; name = $s.name; description = $s.summary; url = $surl; address = [ordered]@{ '@type' = 'PostalAddress'; addressLocality = $s.city; addressRegion = 'BC'; addressCountry = 'CA' } } | ConvertTo-Json -Depth 4 -Compress) -replace '</', '<\/'
  $h = $shell
  $h = Sub $h '<title>[^<]*</title>' "<title>$(Esc $title) | Tiny Trips</title>"
  $h = Sub $h '<link rel="canonical" href="[^"]*">' "<link rel=""canonical"" href=""$surl"">"
  $h = Sub $h '<meta name="description" content="[^"]*">' "<meta name=""description"" content=""$(Esc $sdesc)"">"
  $h = Sub $h '<meta property="og:title" content="[^"]*">' "<meta property=""og:title"" content=""$(Esc $title)"">"
  $h = Sub $h '<meta property="og:description" content="[^"]*">' "<meta property=""og:description"" content=""$(Esc $sdesc)"">"
  $h = Sub $h '<meta property="og:url" content="[^"]*">' "<meta property=""og:url"" content=""$surl"">"
  $h = Sub $h '<meta name="twitter:title" content="[^"]*">' "<meta name=""twitter:title"" content=""$(Esc $title)"">"
  $h = Sub $h '<meta name="twitter:description" content="[^"]*">' "<meta name=""twitter:description"" content=""$(Esc $sdesc)"">"
  $h = Sub $h '<!--seo-start-->.*<!--seo-end-->' "<!--seo-start-->$sbody<!--seo-end-->"
  $idJson = ([string]$s.id | ConvertTo-Json -Compress) -replace '</', '<\/'
  $h = Sub $h '<script src="/app.js[^"]*"></script>' "<script>window.SPOT_ID=$idJson</script><script src=""$appSrc""></script>"
  $h = Sub $h '</head>' "<script type=""application/ld+json"">$sld</script>`n</head>"
  $d = Join-Path $spotDir $s.id
  New-Item -ItemType Directory $d | Out-Null
  [IO.File]::WriteAllText((Join-Path $d 'index.html'), $h, $enc)
}
[IO.File]::WriteAllText((Join-Path $root 'data/spot-pages.json'), (([ordered]@{ ids = @($spots | ForEach-Object { $_.id }) } | ConvertTo-Json -Compress)), $enc)
Write-Host "장소 페이지 $(@($spots).Count)개"

# 예전 주소(things-to-do-with-kids-<도시>)로 들어와도 새 주소로 넘어가게 이동용 페이지를 만들어요 (GitHub Pages 는 서버 리다이렉트가 없어서)
foreach ($p in ($pages | Where-Object { $_.slug -like 'places-to-take-kids-*' })) {
  $old = $p.slug -replace '^places-to-take-kids-', 'things-to-do-with-kids-'
  $to = "$site/guides/$($p.slug)/"
  $stub = "<!doctype html><html lang=""en""><head><meta charset=""utf-8""><title>Moved: $(Esc $p.h1)</title><link rel=""canonical"" href=""$to""><meta http-equiv=""refresh"" content=""0; url=/guides/$($p.slug)/""><script>location.replace('/guides/$($p.slug)/' + location.hash)</script></head><body><p>This page moved to <a href=""/guides/$($p.slug)/"">$(Esc $p.h1)</a>.</p></body></html>"
  $d = Join-Path $guideDir $old
  New-Item -ItemType Directory $d -Force | Out-Null
  [IO.File]::WriteAllText((Join-Path $d 'index.html'), $stub, $enc)
}
# 사라진 안내 주소 → 가장 가까운 안내 (구글이 이미 아는 주소가 404가 되지 않게). 안내가 없어지면 여기에 한 줄 추가해요
$MOVED = [ordered]@{ 'indoor-play-centres-vancouver' = 'indoor-places-to-take-kids-vancouver' }
foreach ($old in $MOVED.Keys) {
  $newPage = $pages | Where-Object { $_.slug -eq $MOVED[$old] } | Select-Object -First 1
  if (-not $newPage) { Write-Host "이동할 안내가 없어요: $old -> $($MOVED[$old])"; continue }
  if ($pages | Where-Object { $_.slug -eq $old }) { continue }   # 다시 생긴 안내는 이동하지 않아요
  $to = "$site/guides/$($newPage.slug)/"
  $stub = "<!doctype html><html lang=""en""><head><meta charset=""utf-8""><title>Moved: $(Esc $newPage.h1)</title><link rel=""canonical"" href=""$to""><meta http-equiv=""refresh"" content=""0; url=/guides/$($newPage.slug)/""><script>location.replace('/guides/$($newPage.slug)/' + location.hash)</script></head><body><p>This page moved to <a href=""/guides/$($newPage.slug)/"">$(Esc $newPage.h1)</a>.</p></body></html>"
  $d = Join-Path $guideDir $old
  New-Item -ItemType Directory $d -Force | Out-Null
  [IO.File]::WriteAllText((Join-Path $d 'index.html'), $stub, $enc)
}
# 안내 목록 페이지 (도시별로 묶어서)
$idx = New-Object System.Text.StringBuilder
foreach ($c in (SortOrd $CITIES { param($c) $c })) {
  $cp = @($pages | Where-Object { $_.city -eq $c })
  if (-not $cp) { continue }
  [void]$idx.AppendLine("<h2>$(Esc $c)</h2><ul>" + (($cp | ForEach-Object { "<li><a href=""/guides/$($_.slug)/"">$(Esc $_.h1)</a> ($($_.spots.Count))</li>" }) -join '') + '</ul>')
}
$mp = @($pages | Where-Object { -not $_.city })
[void]$idx.AppendLine('<h2>Metro Vancouver</h2><ul>' + (($mp | ForEach-Object { "<li><a href=""/guides/$($_.slug)/"">$(Esc $_.h1)</a> ($($_.spots.Count))</li>" }) -join '') + '</ul>')
# 안내 목록도 진짜 앱을 보여주고, 도시·종류별 목록은 아래에 접어 둬요 (다른 안내 페이지와 같은 방식)
$L = 'underline text-violet-700 dark:text-violet-300'
$idxBody = ($idx.ToString()).Replace('<h2>', '<h2 class="font-bold mt-5 mb-1">').Replace('<ul>', '<ul class="list-disc pl-5 space-y-0.5">').Replace('<a href', "<a class=""$L"" href")
$idxBody = "<details><summary class=""cursor-pointer select-none font-semibold text-slate-500 dark:text-slate-400"">Places to take kids in Metro Vancouver: guides by city and kind</summary><div class=""mt-3""><h1 class=""font-brand text-2xl md:text-3xl font-extrabold mb-2 text-slate-900 dark:text-slate-100"">Places to take kids in Metro Vancouver</h1><p class=""mb-2"">Pick a city or a kind of place. Each guide lists the places with a short description, and links to the Tiny Trips app for hours and what parents say.</p>" + $idxBody + "</div></details>"
$idxDesc = 'Guides to playgrounds, spray parks, farms, museums and indoor play for kids in Metro Vancouver, Abbotsford and Chilliwack, by city and by kind.'
$idxTitle = 'Places to take kids in Metro Vancouver: guides by city and kind'
$idxHtml = $shell
$idxHtml = Sub $idxHtml '<title>[^<]*</title>' "<title>$idxTitle | Tiny Trips</title>"
$idxHtml = Sub $idxHtml '<link rel="canonical" href="[^"]*">' "<link rel=""canonical"" href=""$site/guides/"">"
$idxHtml = Sub $idxHtml '<meta name="description" content="[^"]*">' "<meta name=""description"" content=""$idxDesc"">"
$idxHtml = Sub $idxHtml '<meta property="og:url" content="[^"]*">' "<meta property=""og:url"" content=""$site/guides/"">"
$idxHtml = Sub $idxHtml '<!--seo-start-->.*<!--seo-end-->' "<!--seo-start-->$idxBody<!--seo-end-->"
[IO.File]::WriteAllText((Join-Path $guideDir 'index.html'), $idxHtml, $enc)

# 사이트맵
$sm = New-Object System.Text.StringBuilder
[void]$sm.AppendLine('<?xml version="1.0" encoding="UTF-8"?>')
[void]$sm.AppendLine('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
[void]$sm.AppendLine("  <url><loc>$site/</loc><changefreq>weekly</changefreq></url>")
[void]$sm.AppendLine("  <url><loc>$site/guides/</loc><lastmod>$today</lastmod><changefreq>weekly</changefreq></url>")
foreach ($p in $pages) { [void]$sm.AppendLine("  <url><loc>$site/guides/$($p.slug)/</loc><lastmod>$today</lastmod><changefreq>weekly</changefreq></url>") }
foreach ($s in (SortOrd $spots { param($s) [string]$s.id })) { [void]$sm.AppendLine("  <url><loc>$site/spots/$($s.id)/</loc><lastmod>$today</lastmod><changefreq>monthly</changefreq></url>") }
[void]$sm.AppendLine('</urlset>')
[IO.File]::WriteAllText((Join-Path $root 'sitemap.xml'), $sm.ToString(), $enc)
# 점검: 결과가 말이 되는지 (데이터가 비었거나 파일이 빠졌는데 그대로 배포되지 않게)
$nGuide = @(Get-ChildItem $guideDir -Directory | Where-Object { Test-Path (Join-Path $_.FullName 'index.html') }).Count
$nSpot = @(Get-ChildItem $spotDir -Directory).Count
$nLoc = ([regex]::Matches($sm.ToString(), '<loc>')).Count
if (@($spots).Count -lt 300) { throw "빌드 중단: 장소가 너무 적어요 ($(@($spots).Count)곳)" }
if ($nSpot -ne @($spots).Count) { throw "빌드 중단: 장소 페이지 $nSpot 개 != 장소 $(@($spots).Count) 곳" }
if ($nLoc -ne ($pages.Count + $nSpot + 2)) { throw "빌드 중단: 사이트맵 $nLoc 개 != 안내 $($pages.Count) + 장소 $nSpot + 2" }
if ($nGuide -lt $pages.Count) { throw "빌드 중단: 안내 페이지 폴더 $nGuide 개 < $($pages.Count)" }
Write-Host "끝: guides/ $($pages.Count + 1)쪽, spots/ ${nSpot}쪽, sitemap.xml ${nLoc}개, app.js?v=$ver"
