"""
Writes data/how-to.json: the words and the drawings of every picture guide.

    python3 make_guides.py

Words are edited here, drawings in knot.py and waste.py. Everything is text, so
the guides are inside the app and need no internet.
"""
import json
from pathlib import Path

import knot
import waste

OUT = Path(__file__).resolve().parents[2]/"data"/"how-to.json"

GUIDES = [
    dict(id="bowline", title="ربطة البولين", line="حلقة ما تضيق، وتنفك بسهولة", icon="link",
         use="للخيمة، وتعليق الأغراض، وربط الحبل بشجرة.",
         steps=["خذ مسافة من طرف الحبل، وسوّ حلقة صغيرة. الطرف يمر فوق الحبل.",
                "دخّل الطرف في الحلقة من تحت لفوق.",
                "لف الطرف من ورا الحبل الواقف.",
                "نزّل الطرف في نفس الحلقة الصغيرة.",
                "امسك الحلقة الكبيرة واسحب الحبل الواقف. خل الطرف طويل، على الأقل شبر."],
         warning="لا تستخدمها للتسلق أو رفع شخص. تأكد منها كل فترة، لأنها ترتخي إذا الحبل ارتخى.",
         colour="#0B4A33", pictures=knot.steps(), checked="2026-12-27",
         sources=[["Animated Knots: Bowline", "https://animatedknots.com/bowline/"],
                  ["Scout Life: Bowline", "https://scoutlife.org/video-audio/147687/how-to-tie-the-bowline-knot/"],
                  ["The Manual: Bowline", "https://themanual.com/outdoors/how-to-tie-a-bowline-knot"]]),
    dict(id="waste", title="وين تروح زبالتك؟", line="اترك المكان أنظف مما كان", icon="trash-bin",
         use="للبر والشاطئ والجبل.",
         steps=["كل شي جبته معك يرجع معك، حتى بقايا الأكل.",
                "لا تحرق الزبالة ولا تدفنها. ما تختفي، والحيوانات تطلعها.",
                "للحمام: ابعد 70 خطوة عن الموية والمخيم والطريق.",
                "احفر حفرة عمقها 15 إلى 20 سم، وغطها بعد ما تخلص.",
                "المناديل في كيس مقفل وترجع معك، حتى المناديل المبللة."],
         warning="النار برا الأماكن المخصصة غرامتها توصل 3,000 ريال.",
         colour="#F6D9A6", pictures=waste.steps(), checked="2026-12-27",
         sources=[["Leave No Trace: Dispose of waste properly", "https://lnt.org/learn/principle-3"],
                  ["سبق، 10 ديسمبر 2026: الأمن البيئي", "https://sabq.org/article/bq7fm2k"]]),
]


def main():
    knot.test()
    guides = []
    for g in GUIDES:
        g = dict(g)
        pictures = g.pop("pictures")
        g["steps"] = [dict(text=t, box=box, shapes=shapes) for t, (shapes, box) in zip(g["steps"], pictures, strict=True)]
        g["sources"] = [dict(name=n, url=u) for n, u in g["sources"]]
        guides.append(g)
    text = json.dumps(guides, ensure_ascii=False, separators=(",", ":"))
    OUT.write_text(text.replace('},{"text"', '},\n{"text"').replace('},{"id"', '},\n\n{"id"')+"\n")
    for g in guides:
        print(g["id"], len(json.dumps(g, ensure_ascii=False, separators=(",", ":")).encode()), "bytes")


if __name__ == "__main__":
    main()
