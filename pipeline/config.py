"""One place for the date window and the kinds of work. Nothing outside WINDOW is ever published."""
import re

WINDOW = ("2025-02-01", "2025-09-30")

# slug: (name shown on the site, one plain sentence, recall pattern)
# The pattern only finds candidates. Every candidate is then judged by a reader.
WORK = {
    "records": ("Matching financial records", "Checking that two sets of books agree, and finding out why when they don't.",
        r"reconcil|bookkeep|general ledger|month[- ]end|\bclose the books|journal entr|ledger"),
    "invoices": ("Handling invoices and collections", "Reading bills, checking them against orders, and getting paid.",
        r"invoic|accounts payable|accounts receivable|\bbilling (?:operations|specialist|team|process|errors|issues|inquir)|collections\b"),
    "suspicious": ("Reviewing suspicious activity", "Deciding whether a payment or a new customer is genuine.",
        r"suspicious|\bAML\b|\bKYC\b|\bKYB\b|transaction monitoring|fraud(?:ulent)? |chargeback"),
    "compliance": ("Staying compliant", "Filings, audits and the evidence that rules were followed.",
        r"regulatory (?:fil|submission|report|compliance|requirement)|compliance (?:program|process|audit|report|review|automation|platform|work)|SOC ?2|(?:internal|external|security|financial|safety) audits?\b|audit (?:trail|evidence|prep|read)"),
    "support": ("Answering customers", "Replying to questions, fixing problems and handling complaints.",
        r"customer support|support tickets?|customer inquir|customer issues|help ?desk|tier [123]|contact cent|call cent"),
    "prospecting": ("Finding new customers", "Researching, calling and emailing people who might buy.",
        r"prospecting|outbound (?:sales|prospect|call|email|outreach|campaign|activit)|cold call|lead gen|pipeline generation|qualif\w+ leads|book(?:ing)? meetings"),
    "documents": ("Reading documents and entering data", "Turning PDFs, forms and emails into clean records.",
        r"data entry|document processing|unstructured (?:data|documents?)|extract\w* (?:data|information)|paperwork|\bPDFs?\b|digitiz"),
    "scheduling": ("Scheduling and dispatch", "Getting the right people to the right place at the right time.",
        r"schedul(?:e|ing) (?:interviews|meetings|appointments|patients|visits|shifts|crews|jobs)|appointment|dispatch|calendar"),
    "recruiting": ("Finding and screening candidates", "Sourcing people, reading applications and running interviews.",
        r"sourc(?:e|ing) (?:and |candidates|talent)|candidate (?:experience|pipeline|sourcing)|screen(?:ing)? (?:candidates|resumes)|full[- ]cycle recruit|recruiting process"),
    "testing": ("Testing software", "Clicking through a product to find what's broken before customers do.",
        r"manual test|test plans?|regression test|test cases|\bQA\b|quality assurance"),
    "inventory": ("Tracking stock and shipments", "Counting what's there, moving it and sorting out what's missing.",
        r"inventory|purchase orders?|procurement|freight|shipments?|warehouse"),
    "incidents": ("Responding to outages", "Being on call, finding what broke and getting it running again.",
        r"on[- ]call|incident (?:response|management)|root cause|outages?|alert fatigue|triage"),
}
PATTERN = {k: re.compile(v[2], re.I) for k, v in WORK.items()}
