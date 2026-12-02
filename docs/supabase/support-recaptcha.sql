begin;

-- Contact creation now reaches this RPC only after Worker-side verification.
revoke execute on function public.mango_support_submit(uuid, text, text, text),
  public.mango_support_submit_tracked(uuid, text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.mango_support_submit_tracked(uuid, text, text, text, text)
  to service_role;

commit;
