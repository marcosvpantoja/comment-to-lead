-- H1: o tema do material explica a concentração de leads em um funil?
-- Só agregados, nenhuma coluna pessoal. Somente leitura.
-- Aproximação: associa o lead à última automação do contato (contacts.last_automation_id).
select
  a.name                                              as automacao,
  f.slug                                              as funil,
  count(distinct q.contact_id)                        as contatos_que_receberam_o_link,
  count(distinct l.id)                                as leads,
  round(100.0 * count(distinct l.id)
        / nullif(count(distinct q.contact_id), 0), 1) as pct_conversao
from queue q
join automations a on a.id = q.automation_id
join contacts c    on c.id = q.contact_id and c.last_automation_id = a.id
left join funnel_leads l on l.contact_id = c.id
left join funnels f      on f.id = l.funnel_id
where q.kind = 'link_message' and q.status = 'sent'
group by a.name, f.slug
order by contatos_que_receberam_o_link desc;
