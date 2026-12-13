import { scriptJson, type JsonLdObject } from '../seo/structured-data';

/** Structured data for crawlers: one script tag, escaped (src/seo/structured-data.ts). */
export function JsonLd({ data }: { data: JsonLdObject | readonly JsonLdObject[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: scriptJson(data) }} />;
}
