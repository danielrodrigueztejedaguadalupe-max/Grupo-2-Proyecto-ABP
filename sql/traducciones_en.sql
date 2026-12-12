
--introducion masiva de datos para probar lo de la traduccion

USE JuegoDelDado;

-- ===== ETAPAS (7) =====
UPDATE etapas
SET texto_en = CASE id
    WHEN 1 THEN 'Childhood / Education'
    WHEN 2 THEN 'Youth / Paperwork'
    WHEN 3 THEN 'Employment'
    WHEN 4 THEN 'Religion'
    WHEN 5 THEN 'Health'
    WHEN 6 THEN 'Housing / Family'
    WHEN 7 THEN 'Social participation'
    ELSE texto_en
END;

-- ===== PREGUNTAS (15) =====
UPDATE preguntas
SET texto_en = CASE id
    WHEN 1 THEN 'I want to enrol at school'
    WHEN 2 THEN 'I want to meet my classmates'
    WHEN 3 THEN 'I want to eat in the school canteen'
    WHEN 4 THEN 'I want to open a bank account'
    WHEN 5 THEN 'I want to register as a resident in my town'
    WHEN 6 THEN 'I want to find a job'
    WHEN 7 THEN 'I want to have the day of my festival off'
    WHEN 8 THEN 'I want to celebrate my religious festival'
    WHEN 9 THEN 'I want to say goodbye to a deceased relative according to my rite'
    WHEN 10 THEN 'I want to understand my diagnosis and my treatment'
    WHEN 11 THEN 'I want to rent a home'
    WHEN 12 THEN 'I want to register my newborn child'
    WHEN 13 THEN 'I want someone to look after my children while I work'
    WHEN 14 THEN 'I want to take part in the decisions of my neighbourhood'
    WHEN 15 THEN 'I want to do volunteer work'
    ELSE texto_en
END;

-- ===== RESPUESTAS (60) =====
-- La clave de respuestas es doble (idPregunta, numRespuesta), por eso el
-- CASE compara las dos columnas a la vez.
UPDATE respuestas
SET texto_en = CASE
    -- Pregunta 1: matricularme en el colegio
    WHEN idPregunta = 1 AND numRespuesta = 1 THEN 'Hand in all the documents at the school office'
    WHEN idPregunta = 1 AND numRespuesta = 2 THEN 'Speak directly with the school management'
    WHEN idPregunta = 1 AND numRespuesta = 3 THEN 'Present my previous studies from my country so they are recognised'
    WHEN idPregunta = 1 AND numRespuesta = 4 THEN 'Ask for an appointment at the local school enrolment office for guidance'
    -- Pregunta 2: conocer a mis compañeros de clase
    WHEN idPregunta = 2 AND numRespuesta = 1 THEN 'Introduce myself out loud to the whole class'
    WHEN idPregunta = 2 AND numRespuesta = 2 THEN 'Join the playground game the others are playing'
    WHEN idPregunta = 2 AND numRespuesta = 3 THEN 'Invite them to my birthday party at home'
    WHEN idPregunta = 2 AND numRespuesta = 4 THEN 'Ask the teacher for a group introduction activity'
    -- Pregunta 3: comer en el comedor del colegio
    WHEN idPregunta = 3 AND numRespuesta = 1 THEN 'Eat the single menu of the day'
    WHEN idPregunta = 3 AND numRespuesta = 2 THEN 'Ask for the alternative menu by filling in the school form'
    WHEN idPregunta = 3 AND numRespuesta = 3 THEN 'Sit down to eat with a group of classmates'
    WHEN idPregunta = 3 AND numRespuesta = 4 THEN 'Bring my food from home in a lunch box'
    -- Pregunta 4: abrir una cuenta bancaria
    WHEN idPregunta = 4 AND numRespuesta = 1 THEN 'Go to the branch with my documents'
    WHEN idPregunta = 4 AND numRespuesta = 2 THEN 'Explain to the employee what I need'
    WHEN idPregunta = 4 AND numRespuesta = 3 THEN 'Open it as the account holder without needing anyone with me'
    WHEN idPregunta = 4 AND numRespuesta = 4 THEN 'Ask an association to accompany me through the process'
    -- Pregunta 5: empadronarme en mi municipio
    WHEN idPregunta = 5 AND numRespuesta = 1 THEN 'Present a housing contract and a valid passport'
    WHEN idPregunta = 5 AND numRespuesta = 2 THEN 'Book an appointment on the town hall website'
    WHEN idPregunta = 5 AND numRespuesta = 3 THEN 'Present official documents from my country of origin'
    WHEN idPregunta = 5 AND numRespuesta = 4 THEN 'Go without an appointment to the town hall citizen service office'
    -- Pregunta 6: encontrar trabajo
    WHEN idPregunta = 6 AND numRespuesta = 1 THEN 'Hand in my CV at a company that is hiring'
    WHEN idPregunta = 6 AND numRespuesta = 2 THEN 'Do the job interview'
    WHEN idPregunta = 6 AND numRespuesta = 3 THEN 'Apply for a job dealing directly with customers'
    WHEN idPregunta = 6 AND numRespuesta = 4 THEN 'Sign up at the public employment service job bank'
    -- Pregunta 7: tener libre el día de mi festividad
    WHEN idPregunta = 7 AND numRespuesta = 1 THEN 'Mark it on the work calendar as an official holiday'
    WHEN idPregunta = 7 AND numRespuesta = 2 THEN 'Negotiate it with my boss by explaining my reasons'
    WHEN idPregunta = 7 AND numRespuesta = 3 THEN 'Ask my supervisor to change my shift'
    WHEN idPregunta = 7 AND numRespuesta = 4 THEN 'Swap shifts with a colleague on my own'
    -- Pregunta 8: celebrar mi festividad religiosa
    WHEN idPregunta = 8 AND numRespuesta = 1 THEN 'Celebrate it at the authorised place of worship of my community'
    WHEN idPregunta = 8 AND numRespuesta = 2 THEN 'Ask the town hall for permission to celebrate it in a public space'
    WHEN idPregunta = 8 AND numRespuesta = 3 THEN 'Invite the neighbours to learn about the festival'
    WHEN idPregunta = 8 AND numRespuesta = 4 THEN 'Celebrate it at home with my family'
    -- Pregunta 9: despedir a un familiar fallecido según mi rito
    WHEN idPregunta = 9 AND numRespuesta = 1 THEN 'Bury them in a section of the cemetery for my religion'
    WHEN idPregunta = 9 AND numRespuesta = 2 THEN 'Register the death and arrange the transfer'
    WHEN idPregunta = 9 AND numRespuesta = 3 THEN 'Hire the funeral service explaining what I need'
    WHEN idPregunta = 9 AND numRespuesta = 4 THEN 'Hold a private ceremony with my family and my community'
    -- Pregunta 10: entender mi diagnóstico y mi tratamiento
    WHEN idPregunta = 10 AND numRespuesta = 1 THEN 'Read the medical report and the treatment instructions'
    WHEN idPregunta = 10 AND numRespuesta = 2 THEN 'Present my medical history from my country'
    WHEN idPregunta = 10 AND numRespuesta = 3 THEN 'Ask for the treatment to respect my beliefs'
    WHEN idPregunta = 10 AND numRespuesta = 4 THEN 'Ask for a written summary with a simple explanation and pictograms'
    -- Pregunta 11: alquilar una vivienda
    WHEN idPregunta = 11 AND numRespuesta = 1 THEN 'Give my employment contract and documents to the landlord'
    WHEN idPregunta = 11 AND numRespuesta = 2 THEN 'Negotiate the conditions with the landlord'
    WHEN idPregunta = 11 AND numRespuesta = 3 THEN 'Visit the flat and introduce myself in person'
    WHEN idPregunta = 11 AND numRespuesta = 4 THEN 'Go to a social rental programme with mediation'
    -- Pregunta 12: inscribir a mi hijo recién nacido en el registro
    WHEN idPregunta = 12 AND numRespuesta = 1 THEN 'Present the family book and my documents'
    WHEN idPregunta = 12 AND numRespuesta = 2 THEN 'Register the name I have chosen according to my culture'
    WHEN idPregunta = 12 AND numRespuesta = 3 THEN 'Book an appointment on the civil registry website'
    WHEN idPregunta = 12 AND numRespuesta = 4 THEN 'Ask social services to accompany me through the process'
    -- Pregunta 13: que alguien cuide de mis hijos mientras trabajo
    WHEN idPregunta = 13 AND numRespuesta = 1 THEN 'Apply for a place at the public nursery'
    WHEN idPregunta = 13 AND numRespuesta = 2 THEN 'Ask my family to share the childcare'
    WHEN idPregunta = 13 AND numRespuesta = 3 THEN 'Hire someone to look after them through an advert'
    WHEN idPregunta = 13 AND numRespuesta = 4 THEN 'Organise childcare shifts with other families from the school'
    -- Pregunta 14: participar en las decisiones de mi barrio
    WHEN idPregunta = 14 AND numRespuesta = 1 THEN 'Vote in the local elections'
    WHEN idPregunta = 14 AND numRespuesta = 2 THEN 'Speak at the residents meeting'
    WHEN idPregunta = 14 AND numRespuesta = 3 THEN 'Propose an idea at the residents association'
    WHEN idPregunta = 14 AND numRespuesta = 4 THEN 'Leave my proposal in the suggestion box of the community centre'
    -- Pregunta 15: hacer voluntariado
    WHEN idPregunta = 15 AND numRespuesta = 1 THEN 'Join an NGO through its online registration form'
    WHEN idPregunta = 15 AND numRespuesta = 2 THEN 'Join an association linked to a religious organisation'
    WHEN idPregunta = 15 AND numRespuesta = 3 THEN 'Volunteer in direct customer service'
    WHEN idPregunta = 15 AND numRespuesta = 4 THEN 'Take part in an open park clean-up day'
    ELSE texto_en
END;


