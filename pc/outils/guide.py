#!/usr/bin/env python3
# Guide en PDF, léger (polices standard, sans images) : python3 outils/guide.py  -> dist/Guide-Ma-soundboard.pdf
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate,Paragraph,Table,TableStyle,Spacer,KeepTogether,ListFlowable,ListItem,HRFlowable
from reportlab import rl_config
import json,os
rl_config.useA85=0   # fichier plus petit
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));V=json.load(open(R+'/app/package.json'))['version'];V=V[:-2] if V.endswith('.0') else V
ZIP='Ma-soundboard-Windows-v%s.zip'%V;N=HexColor('#1c1620');J=HexColor('#ffcb1f');C=HexColor('#fff1bd');G=HexColor('#bbbbbb')
P=ParagraphStyle('p',fontName='Helvetica',fontSize=10.5,leading=14,textColor=N);T=ParagraphStyle('t',parent=P,fontName='Helvetica-Bold',fontSize=22,leading=28);H=ParagraphStyle('h',parent=P,fontName='Helvetica-Bold',fontSize=14,leading=17,spaceBefore=11)
a=lambda u:'<a href="%s" color="#0645d8"><u>%s</u></a>'%(u,u);p=lambda t:Paragraph(t,P)
def tab(L,w=46):
    t=Table([[p('<b>%s</b>'%x),p(y)] for x,y in L],colWidths=[w*mm,(175.7-w)*mm]);t.setStyle(TableStyle([('GRID',(0,0),(-1,-1),.6,G),('BACKGROUND',(0,0),(0,-1),C),('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),4),('BOTTOMPADDING',(0,0),(-1,-1),5)]));return t
def liste(L,num):return ListFlowable([ListItem(p(x),spaceAfter=3) for x in L],bulletType='1' if num else 'bullet',bulletFormat='%s.' if num else None,bulletFontName='Helvetica',bulletFontSize=10.5,leftIndent=16,start=None if num else '\u2022')
def bloc(t,*k):return KeepTogether([Paragraph(t,H),HRFlowable(width='100%',thickness=2.2,color=J,spaceBefore=2,spaceAfter=5),*k])
titre=Table([[Paragraph('Ma soundboard %s : le guide'%V,T)]],colWidths=[175.7*mm]);titre.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),J),('LEFTPADDING',(0,0),(-1,-1),12),('TOPPADDING',(0,0),(-1,-1),8),('BOTTOMPADDING',(0,0),(-1,-1),12)]))
E=[titre,
bloc('Les liens utiles',tab([
 ('Conversation avec Claude',a('https://claude.ai/code/session_017tDYhaEBAoGNs7nE8udStv')+'<br/>Pour y télécharger <b>'+ZIP+'</b> (255 Mo). Connectez-vous avec votre compte Claude.'),
 ('Version téléphone',a('https://claude.ai/artifact/98u4h584thEXXA2uV5WN2m')+'<br/>Vous seul pouvez l\'ouvrir. Pour vos amis : bouton Partager de la page.'),
 ('VB-CABLE (gratuit)',a('https://vb-audio.com/Cable/')),('MyInstants',a('https://www.myinstants.com/'))])),
bloc('Étape 1 : installer l\'application',liste(['Sur le PC, ouvrez la conversation et téléchargez <b>'+ZIP+'</b>.','Ouvrez le zip et double-cliquez sur <b>Installer Ma soundboard</b>.','Si Windows affiche un avertissement : <b>Informations complémentaires</b>, puis <b>Exécuter quand même</b>. L\'application n\'est pas signée, c\'est pour ça.','Au premier lancement, restez connecté à Internet quelques minutes : les répliques se téléchargent (environ 15 Mo).'],1)),
bloc('Étape 2 : installer VB-CABLE',p('C\'est lui qui envoie les sons dans Discord.'),Spacer(1,3),liste(['Dans l\'application, cliquez sur <b>Discord : il manque VB-CABLE</b>, puis sur <b>Télécharger VB-CABLE</b>.','Décompressez le fichier. Clic droit sur <b>VBCABLE_Setup_x64</b>, puis <b>Exécuter en tant qu\'administrateur</b>.','Redémarrez le PC.'],1)),
bloc('Étape 3 : régler Discord (une seule fois)',p('Dans Discord : <b>Paramètres &gt; Voix et vidéo</b>.'),Spacer(1,4),tab([('Périphérique d\'entrée','CABLE Output'),('Périphérique de sortie','Votre casque Logitech'),('Profil d\'entrée','Studio, si Discord le propose'),('Sinon, à désactiver','Suppression du bruit, annulation d\'écho, contrôle automatique du gain, sensibilité automatique du micro')])),
bloc('Étape 4 : vérifier',liste(['Ouvrez l\'application : le point doit être vert, avec <b>Prêt pour Discord</b>.','Cliquez dessus et vérifiez <b>Mon micro</b> et <b>Mon casque</b> : votre Logitech.','Dans <b>Réglages</b>, cliquez sur <b>Tout vérifier</b>, puis sur <b>Commencer</b> : un robot essaie chaque bouton en une minute environ, puis remet tout comme avant.','Appelez un ami, parlez, puis lancez un son. Il doit entendre les deux.'],1),p('<b>Gardez l\'application ouverte pendant l\'appel</b> : votre voix passe par elle. Quand vous ne l\'utilisez pas, remettez votre micro Logitech dans Discord.')),
bloc('La Soundboard',liste(['<b>Jouer un son</b> : cliquez dessus. Cliquez encore pour l\'arrêter.','<b>Le cœur</b> : ajoute aux favoris. <b>Les 3 petits points</b> : régler, changer le logo, supprimer.','<b>Ajouter un son</b> : cherchez un nom, collez un lien ou choisissez un fichier. Choisissez ensuite le logo, puis <b>C\'est bon</b>.','<b>YouTube ou TikTok</b> (PC) : dans Ajouter un son, cliquez sur <b>Enregistrer le son du PC</b> pendant que la vidéo joue.','<b>Pour moi seul</b> (PC) : vous testez un son sans que vos amis l\'entendent.'],0)),
bloc('La Musique de fond',tab([('Scènes','Un appui lance la musique et l\'ambiance ensemble, comme Banquet du roi.'),('Musiques','Un appui sur Banquet, Combat ou Peur lance ce genre de musique. Les morceaux s\'enchaînent.'),('Ambiances','Feu, pluie, taverne... Touchez-en plusieurs pour les mélanger.'),('Bouton jaune','Pause, puis lecture au même endroit.'),('Flèche','Morceau suivant.'),('Bouton rouge','Arrête tout : les sons et la musique. Le bouton jaune relance la musique.')]),Spacer(1,4),p('Si « Chargement » s\'affiche, attendez : la musique démarre toute seule.')),
bloc('Les touches du PC',tab([('Ctrl + F1 à Ctrl + F11','Les sons les plus connus'),('Ctrl + F12','Tout arrêter'),('Ctrl + Alt + P','Pause ou reprise de la musique'),('Votre propre touche','Les 3 petits points du son, puis choisissez une touche avec Ctrl')])),
bloc('Si ça ne marche pas',tab([('Le point n\'est pas vert','Vérifiez que VB-CABLE est installé et que le PC a redémarré.'),('Mes amis n\'entendent rien','Dans Discord, l\'entrée doit être CABLE Output. Vérifiez aussi que Pour moi seul et Couper mon micro sont désactivés.'),('Les sons sont hachés','Désactivez la suppression du bruit dans Discord (étape 3).'),('Je n\'entends plus mes jeux ou mes vidéos','Windows : Paramètres &gt; Système &gt; Son &gt; Sortie, puis choisissez votre casque.'),('Autre problème','Lancez Tout vérifier, cliquez sur Copier le rapport et collez-le dans la conversation. Une photo de l\'écran aide aussi.')])),
Spacer(1,8),p('<b>À savoir :</b> l\'application a été essayée sur un vrai Windows, de la même famille que Windows 11, avec le vrai VB-CABLE. Discord et votre casque restent à essayer : faites un test avec un ami avant votre partie. Gardez les extraits de Kaamelott et de MyInstants entre amis, pas en vidéo publique.')]
F=R+'/dist/Guide-Ma-soundboard.pdf'
SimpleDocTemplate(F,pagesize=A4,leftMargin=15*mm,rightMargin=15*mm,topMargin=13*mm,bottomMargin=13*mm,title='Guide Ma soundboard',author='',pageCompression=1).build(E);print(F,os.path.getsize(F),'octets')
