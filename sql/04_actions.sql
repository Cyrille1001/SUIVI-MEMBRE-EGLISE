-- ADD : « Action à mener » = visite ou appel – à exécuter une seule fois (sans danger si déjà exécuté)
-- Les visites déjà enregistrées gardent le type « Visite ».
alter table visites add column if not exists type_action text not null default 'Visite';
alter table visites drop constraint if exists visites_type_action_check;
alter table visites add constraint visites_type_action_check check (type_action in ('Par appel','Visite'));
