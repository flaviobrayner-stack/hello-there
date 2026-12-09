update public.students
set birthplace_uf = coalesce(
      nullif(upper(btrim(birthplace_uf)), ''),
      upper(substring(btrim(birthplace) from '(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)$'))
    ),
    birthplace = btrim(regexp_replace(
      btrim(birthplace),
      '[[:space:]]*[-/][[:space:]]*(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)$',
      '',
      'i'
    )),
    updated_at = now()
where birthplace ~* '[-/][[:space:]]*(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)$';
