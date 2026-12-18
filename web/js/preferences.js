/* Local appearance and interface language. Catalog names and summaries remain source content. */
(() => {
  const languages = { en: 'English', ru: 'Русский', fr: 'Français', de: 'Deutsch', it: 'Italiano', es: 'Español', pl: 'Polski', ko: '한국어', ja: '日本語' };
  const codes = Object.keys(languages);
  const rows = `
Queue|Очередь|Liste|Liste|Lista|Lista|Kolejka|대기 목록|목록
Search|Поиск|Recherche|Suche|Cerca|Buscar|Szukaj|검색|検索
Sign out|Выйти|Se déconnecter|Abmelden|Esci|Cerrar sesión|Wyloguj się|로그아웃|ログアウト
Profile|Профиль|Profil|Profil|Profilo|Perfil|Profil|프로필|プロフィール
Settings|Настройки|Paramètres|Einstellungen|Impostazioni|Ajustes|Ustawienia|설정|設定
Back to profile|Назад к профилю|Retour au profil|Zurück zum Profil|Torna al profilo|Volver al perfil|Wróć do profilu|프로필로 돌아가기|プロフィールに戻る
Back to search|Назад к поиску|Retour à la recherche|Zurück zur Suche|Torna alla ricerca|Volver a la búsqueda|Wróć do wyszukiwania|검색으로 돌아가기|検索に戻る
What will you watch today?|Что посмотрим сегодня?|Qu'allez-vous regarder aujourd'hui ?|Was schaust du heute?|Cosa guarderai oggi?|¿Qué verás hoy?|Co dziś obejrzysz?|오늘은 무엇을 볼까요?|今日は何を観ますか？
Free time|Свободное время|Temps libre|Freie Zeit|Tempo libero|Tiempo libre|Wolny czas|여유 시간|空き時間
Hours|Часы|Heures|Stunden|Ore|Horas|Godziny|시간|時間
Minutes|Минуты|Minutes|Minuten|Minuti|Minutos|Minuty|분|分
Starting|Начало|Début|Beginn|Inizio|Inicio|Początek|시작 시간|開始時刻
Build plan|Составить план|Créer un programme|Plan erstellen|Crea un piano|Crear plan|Ułóż plan|시청 계획 만들기|視聴プランを作成
Quick windows|Быстрый выбор времени|Durées rapides|Schnelle Zeitfenster|Durate rapide|Duraciones rápidas|Szybki wybór czasu|빠른 시간 선택|時間をすばやく選択
Use this time in today’s forecast|Учесть это время в прогнозе на сегодня|Utiliser cette durée dans les prévisions du jour|Diese Zeit für die heutige Prognose verwenden|Usa questo tempo nelle previsioni di oggi|Usar este tiempo en la previsión de hoy|Uwzględnij ten czas w dzisiejszej prognozie|이 시간을 오늘 예측에 적용|この時間を今日の予測に反映
Restore today’s schedule|Вернуть обычное расписание на сегодня|Rétablir l'horaire d'aujourd'hui|Heutigen Zeitplan wiederherstellen|Ripristina il programma di oggi|Restaurar el horario de hoy|Przywróć dzisiejszy harmonogram|오늘 일정을 원래대로|今日の予定を元に戻す
Mark as watched|Отметить просмотренным|Marquer comme vu|Als gesehen markieren|Segna come visto|Marcar como visto|Oznacz jako obejrzane|시청 완료로 표시|視聴済みにする
Weekly schedule|Расписание на неделю|Planning hebdomadaire|Wochenplan|Programma settimanale|Horario semanal|Plan tygodniowy|주간 일정|週間スケジュール
Your usual viewing time, day by day.|Сколько вы обычно смотрите в каждый день недели.|Votre temps de visionnage habituel pour chaque jour.|Deine übliche Sehzeit für jeden Wochentag.|Il tuo tempo di visione abituale per ogni giorno.|Tu tiempo de visionado habitual para cada día.|Twój zwykły czas oglądania w poszczególne dni.|요일별 평소 시청 시간입니다.|曜日ごとの普段の視聴時間です。
Next seven days|Следующие семь дней|Les sept prochains jours|Die nächsten sieben Tage|I prossimi sette giorni|Los próximos siete días|Najbliższe siedem dni|앞으로 7일|今後7日間
Selected day|Выбранный день|Jour sélectionné|Ausgewählter Tag|Giorno selezionato|Día seleccionado|Wybrany dzień|선택한 날짜|選択した日
Edit multiple days|Изменить несколько дней|Modifier plusieurs jours|Mehrere Tage bearbeiten|Modifica più giorni|Editar varios días|Edytuj kilka dni|여러 날짜 수정|複数の日を編集
Edit schedule|Изменить расписание|Modifier le planning|Zeitplan bearbeiten|Modifica programma|Editar horario|Edytuj harmonogram|일정 편집|予定を編集
Select days|Выбрать дни|Choisir les jours|Tage auswählen|Seleziona i giorni|Seleccionar días|Wybierz dni|날짜 선택|曜日を選択
Every day|Каждый день|Tous les jours|Jeden Tag|Ogni giorno|Todos los días|Codziennie|매일|毎日
Weekdays|Будни|Jours de semaine|Wochentage|Giorni feriali|Días laborables|Dni robocze|평일|平日
Weekend|Выходные|Week-end|Wochenende|Fine settimana|Fin de semana|Weekend|주말|週末
Days to edit|Дни для изменения|Jours à modifier|Zu bearbeitende Tage|Giorni da modificare|Días que editar|Dni do edycji|편집할 요일|編集する曜日
Viewing time|Время просмотра|Durée de visionnage|Sehzeit|Tempo di visione|Tiempo de visionado|Czas oglądania|시청 시간|視聴時間
Set hours, minutes, or both. Leave both at zero for a day off.|Укажите часы, минуты или оба значения. Для дня без просмотра оставьте нули.|Indiquez les heures, les minutes ou les deux. Laissez zéro pour un jour sans visionnage.|Stunden, Minuten oder beides angeben. Für einen freien Tag beides auf null lassen.|Imposta ore, minuti o entrambi. Lascia zero per un giorno di pausa.|Indica horas, minutos o ambos. Deja ambos en cero para un día de descanso.|Podaj godziny, minuty lub obie wartości. Zera oznaczają dzień bez oglądania.|시간과 분 중 하나 또는 둘 다 입력하세요. 쉬는 날에는 모두 0으로 두세요.|時間と分のいずれか、または両方を入力してください。視聴しない日は両方とも0にします。
Save schedule|Сохранить расписание|Enregistrer le planning|Zeitplan speichern|Salva programma|Guardar horario|Zapisz harmonogram|일정 저장|予定を保存
Your queue|Ваша очередь|Votre liste|Deine Liste|La tua lista|Tu lista|Twoja kolejka|내 대기 목록|マイリスト
Time remaining|Осталось времени|Temps restant|Verbleibende Zeit|Tempo rimanente|Tiempo restante|Pozostały czas|남은 시간|残り時間
Up next|Дальше|À suivre|Als Nächstes|A seguire|A continuación|Następne|다음 순서|次に観るもの
Edit selected day|Изменить выбранный день|Modifier le jour choisi|Ausgewählten Tag bearbeiten|Modifica il giorno selezionato|Editar el día seleccionado|Edytuj wybrany dzień|선택한 날짜 수정|選択した日を編集
The queue is empty.|Очередь пуста.|Votre liste est vide.|Deine Liste ist leer.|La lista è vuota.|La lista está vacía.|Kolejka jest pusta.|대기 목록이 비어 있습니다.|リストは空です。
Start with something you want to watch|Начните с того, что хотите посмотреть|Commencez par un titre que vous voulez voir|Beginne mit einem Titel den du sehen möchtest|Inizia con qualcosa che vuoi guardare|Empieza con algo que quieras ver|Zacznij od czegoś co chcesz obejrzeć|보고 싶은 작품부터 시작하세요|観たい作品から始めましょう
Find a film or series, add it to your queue, then plan when to watch.|Найдите фильм или сериал, добавьте его в очередь и запланируйте просмотр.|Trouvez un film ou une série ajoutez-le à votre liste puis planifiez le visionnage.|Suche einen Film oder eine Serie füge sie deiner Liste hinzu und plane die Zeit.|Trova un film o una serie aggiungilo alla lista e pianifica quando guardarlo.|Busca una película o serie añádela a tu lista y planifica cuándo verla.|Znajdź film lub serial dodaj go do kolejki i zaplanuj seans.|영화나 시리즈를 찾아 목록에 추가하고 시청 시간을 계획하세요.|映画やシリーズを探してリストに追加し、視聴する時間を計画しましょう。
Find a film or a series|Найти фильм или сериал|Trouver un film ou une série|Film oder Serie suchen|Trova un film o una serie|Buscar una película o serie|Znajdź film lub serial|영화나 시리즈 찾기|映画やシリーズを探す
Undo|Отменить|Annuler|Rückgängig|Annulla|Deshacer|Cofnij|실행 취소|元に戻す
What's next?|Что дальше?|Et maintenant ?|Was kommt als Nächstes?|Cosa guardare?|¿Qué sigue?|Co dalej?|다음에는 무엇을 볼까요?|次は何を観ますか？
Search titles|Поиск названий|Rechercher des titres|Titel suchen|Cerca titoli|Buscar títulos|Szukaj tytułów|제목 검색|作品を検索
Title|Название|Titre|Titel|Titolo|Título|Tytuł|제목|タイトル
Try|Попробуйте|Essayez|Versuche|Prova|Prueba|Spróbuj|추천 검색어|おすすめの検索
Recommendations|Рекомендации|Recommandations|Empfehlungen|Consigli|Recomendaciones|Polecane|추천|おすすめ
Show more|Показать ещё|Afficher plus|Mehr anzeigen|Mostra altri|Mostrar más|Pokaż więcej|더 보기|もっと見る
Not the one — add your own|Не нашли? Добавьте сами|Pas le bon ? Ajoutez le vôtre|Nicht gefunden? Selbst hinzufügen|Non è quello giusto? Aggiungilo tu|¿No es ese? Añade el tuyo|Nie ma tego tytułu? Dodaj go|찾는 작품이 없나요? 직접 추가하세요|見つかりませんか？自分で追加
Year|Год|Année|Jahr|Anno|Año|Rok|연도|年
Episodes|Эпизоды|Épisodes|Folgen|Episodi|Episodios|Odcinki|에피소드|エピソード
Create card|Создать карточку|Créer une fiche|Eintrag erstellen|Crea scheda|Crear ficha|Utwórz kartę|카드 만들기|カードを作成
Overview|Обзор|Aperçu|Übersicht|Panoramica|Resumen|Przegląd|개요|概要
Activity|Активность|Activité|Aktivität|Attività|Actividad|Aktywność|활동|アクティビティ
Taste|Предпочтения|Goûts|Vorlieben|Gusti|Gustos|Gust|취향|好み
Shelf|Полка|Collection|Sammlung|Raccolta|Colección|Półka|완료 목록|視聴済み
Profile sections|Разделы профиля|Sections du profil|Profilbereiche|Sezioni del profilo|Secciones del perfil|Sekcje profilu|프로필 섹션|プロフィールの項目
Summary|Сводка|Résumé|Zusammenfassung|Riepilogo|Resumen|Podsumowanie|요약|概要
This week|На этой неделе|Cette semaine|Diese Woche|Questa settimana|Esta semana|W tym tygodniu|이번 주|今週
Streak|Серия дней|Série|Serie|Serie|Racha|Seria dni|연속 시청|連続視聴
Watched|Просмотрено|Vu|Gesehen|Visti|Visto|Obejrzane|시청함|視聴済み
Finished|Завершено|Terminé|Abgeschlossen|Completati|Terminados|Ukończone|완료|完了
Watching time|Время просмотра|Temps de visionnage|Sehzeit|Tempo di visione|Tiempo de visionado|Czas oglądania|시청 시간|視聴時間
Forecast|Прогноз|Prévisions|Prognose|Previsione|Previsión|Prognoza|예측|予測
The last year|За последний год|La dernière année|Das letzte Jahr|L'ultimo anno|El último año|Ostatni rok|지난 1년|過去1年間
Less|Меньше|Moins|Weniger|Meno|Menos|Mniej|적게|少ない
More|Больше|Plus|Mehr|Più|Más|Więcej|많이|多い
Recently watched|Недавно просмотрено|Récemment vus|Kürzlich gesehen|Visti di recente|Vistos recientemente|Ostatnio obejrzane|최근 시청|最近観た作品
What you watch|Что вы смотрите|Ce que vous regardez|Was du schaust|Cosa guardi|Lo que ves|Co oglądasz|시청 취향|視聴傾向
Favorite genres|Любимые жанры|Genres favoris|Lieblingsgenres|Generi preferiti|Géneros favoritos|Ulubione gatunki|좋아하는 장르|好きなジャンル
Most watched|Чаще всего смотрели|Les plus regardés|Am meisten gesehen|I più guardati|Los más vistos|Najczęściej oglądane|가장 많이 본 작품|よく観た作品
Completed|Завершённое|Terminé|Abgeschlossen|Completati|Completados|Ukończone|완료한 작품|見終えた作品
Settings sections|Разделы настроек|Sections des paramètres|Einstellungsbereiche|Sezioni delle impostazioni|Secciones de ajustes|Sekcje ustawień|설정 섹션|設定項目
Account|Аккаунт|Compte|Konto|Account|Cuenta|Konto|계정|アカウント
Password|Пароль|Mot de passe|Passwort|Password|Contraseña|Hasło|비밀번호|パスワード
Sessions|Сеансы|Sessions|Sitzungen|Sessioni|Sesiones|Sesje|로그인 세션|セッション
Your data|Ваши данные|Vos données|Deine Daten|I tuoi dati|Tus datos|Twoje dane|내 데이터|自分のデータ
How you appear in Gloaming and where letters go.|Ваше имя в Gloaming и адрес для писем.|Votre nom dans Gloaming et l'adresse des courriels.|Dein Name in Gloaming und deine E-Mail-Adresse.|Il tuo nome su Gloaming e l'indirizzo e-mail.|Tu nombre en Gloaming y la dirección de correo.|Twoja nazwa w Gloaming i adres e-mail.|Gloaming에 표시되는 이름과 이메일 수신 주소입니다.|Gloamingでの表示名とメールの送信先です。
Name|Имя|Nom|Name|Nome|Nombre|Nazwa|이름|名前
Save|Сохранить|Enregistrer|Speichern|Salva|Guardar|Zapisz|저장|保存
Shown in the header and on your profile. You still sign in as|Отображается в шапке и профиле. Для входа используйте логин|Affiché dans l'en-tête et le profil. Votre identifiant reste|Wird im Kopfbereich und Profil angezeigt. Dein Login bleibt|Visibile nell'intestazione e nel profilo. Accedi ancora come|Se muestra en la cabecera y el perfil. Sigues entrando como|Widoczna w nagłówku i profilu. Logujesz się jako|헤더와 프로필에 표시됩니다. 로그인할 때는 다음 ID를 사용합니다|ヘッダーとプロフィールに表示されます。ログインIDは次のままです
Email|Электронная почта|E-mail|E-Mail|Email|Correo electrónico|E-mail|이메일|メールアドレス
The Thursday letter and password resets go here. You can also sign in with it.|Сюда приходят письма по четвергам и ссылки для сброса пароля. Адрес также подходит для входа.|La lettre du jeudi et les liens de réinitialisation arrivent ici. Vous pouvez aussi vous connecter avec cette adresse.|Hierher kommen der Donnerstagsbrief und Links zum Zurücksetzen des Passworts. Die Anmeldung ist auch damit möglich.|Qui arrivano la lettera del giovedì e i link per reimpostare la password. Puoi anche accedere con questo indirizzo.|Aquí llegan la carta del jueves y los enlaces para restablecer la contraseña. También puedes iniciar sesión con esta dirección.|Tu trafia czwartkowy list i linki do resetowania hasła. Możesz też logować się tym adresem.|목요일 소식과 비밀번호 재설정 메일을 받습니다. 이 주소로 로그인할 수도 있습니다.|木曜日のお知らせとパスワード再設定メールが届きます。このアドレスでもログインできます。
At least 8 characters, with a letter and a digit. Other devices are signed out after a change.|Минимум 8 символов, включая букву и цифру. После смены пароля другие устройства выйдут из аккаунта.|Au moins 8 caractères, avec une lettre et un chiffre. Les autres appareils seront déconnectés.|Mindestens 8 Zeichen, darunter ein Buchstabe und eine Ziffer. Andere Geräte werden abgemeldet.|Almeno 8 caratteri, con una lettera e un numero. Gli altri dispositivi verranno disconnessi.|Al menos 8 caracteres, con una letra y un número. Se cerrará la sesión en otros dispositivos.|Co najmniej 8 znaków, w tym litera i cyfra. Pozostałe urządzenia zostaną wylogowane.|영문자와 숫자를 포함하여 8자 이상 입력하세요. 변경 후 다른 기기에서는 로그아웃됩니다.|英字と数字を含む8文字以上にしてください。変更後、ほかの端末はログアウトされます。
Current password|Текущий пароль|Mot de passe actuel|Aktuelles Passwort|Password attuale|Contraseña actual|Obecne hasło|현재 비밀번호|現在のパスワード
Repeat new password|Повторите новый пароль|Confirmer le nouveau mot de passe|Neues Passwort wiederholen|Ripeti la nuova password|Repite la nueva contraseña|Powtórz nowe hasło|새 비밀번호 확인|新しいパスワードを再入力
Change password|Сменить пароль|Changer le mot de passe|Passwort ändern|Cambia password|Cambiar contraseña|Zmień hasło|비밀번호 변경|パスワードを変更
Sign out other sessions|Выйти на других устройствах|Déconnecter les autres sessions|Andere Sitzungen abmelden|Disconnetti le altre sessioni|Cerrar las otras sesiones|Wyloguj inne sesje|다른 세션 로그아웃|ほかのセッションをログアウト
Devices where you are signed in to Gloaming.|Устройства, на которых открыт Gloaming.|Appareils où vous êtes connecté à Gloaming.|Geräte, auf denen du bei Gloaming angemeldet bist.|Dispositivi con cui hai effettuato l'accesso a Gloaming.|Dispositivos con sesión iniciada en Gloaming.|Urządzenia zalogowane do Gloaming.|Gloaming에 로그인한 기기입니다.|Gloamingにログインしている端末です。
Take everything with you, or remove it for good.|Скачайте свои данные или удалите их навсегда.|Emportez vos données ou supprimez-les définitivement.|Nimm deine Daten mit oder lösche sie endgültig.|Esporta i tuoi dati o eliminali definitivamente.|Descarga tus datos o elimínalos para siempre.|Pobierz swoje dane lub usuń je na zawsze.|모든 데이터를 다운로드하거나 영구 삭제할 수 있습니다.|すべてのデータを持ち出すか、完全に削除できます。
Export|Экспорт|Exporter|Export|Esporta|Exportar|Eksport|내보내기|エクスポート
Your queue and everything you have watched, as a JSON file.|Ваша очередь и история просмотра в файле JSON.|Votre liste et votre historique de visionnage au format JSON.|Deine Liste und dein Verlauf als JSON-Datei.|La tua lista e la cronologia in un file JSON.|Tu lista y tu historial en un archivo JSON.|Twoja kolejka i historia oglądania w pliku JSON.|대기 목록과 시청 기록을 JSON 파일로 받습니다.|リストと視聴履歴をJSONファイルで受け取れます。
Download|Скачать|Télécharger|Herunterladen|Scarica|Descargar|Pobierz|다운로드|ダウンロード
Delete account|Удалить аккаунт|Supprimer le compte|Konto löschen|Elimina account|Eliminar cuenta|Usuń konto|계정 삭제|アカウントを削除
Removes your queue, history, and sessions. This cannot be undone.|Удалит очередь, историю и сеансы. Отменить это нельзя.|Supprime votre liste, votre historique et vos sessions. Cette action est irréversible.|Löscht deine Liste, deinen Verlauf und deine Sitzungen. Dies kann nicht rückgängig gemacht werden.|Elimina la lista, la cronologia e le sessioni. L'azione è irreversibile.|Elimina tu lista, historial y sesiones. Esta acción no se puede deshacer.|Usunie kolejkę, historię i sesje. Tej operacji nie można cofnąć.|대기 목록, 기록, 세션이 삭제됩니다. 되돌릴 수 없습니다.|リスト、履歴、セッションを削除します。元には戻せません。
Delete…|Удалить…|Supprimer…|Löschen…|Elimina…|Eliminar…|Usuń…|삭제…|削除…
Type your password to confirm|Введите пароль для подтверждения|Saisissez votre mot de passe pour confirmer|Passwort zur Bestätigung eingeben|Inserisci la password per confermare|Escribe tu contraseña para confirmar|Wpisz hasło, aby potwierdzić|확인을 위해 비밀번호 입력|確認のためパスワードを入力
Cancel|Отмена|Annuler|Abbrechen|Annulla|Cancelar|Anuluj|취소|キャンセル
Delete forever|Удалить навсегда|Supprimer définitivement|Endgültig löschen|Elimina definitivamente|Eliminar para siempre|Usuń na zawsze|영구 삭제|完全に削除
A watch queue, and how long it takes.|Очередь просмотра и время, которое она займёт.|Une liste à voir et le temps qu'il vous faudra.|Eine Merkliste und die Zeit, die sie braucht.|Una lista da guardare e il tempo necessario.|Una lista para ver y el tiempo que requiere.|Kolejka do obejrzenia i potrzebny na nią czas.|보고 싶은 작품과 필요한 시간을 관리하는 목록.|観たい作品と必要な時間がわかるリスト。
Sign in|Войти|Se connecter|Anmelden|Accedi|Iniciar sesión|Zaloguj się|로그인|ログイン
Login|Логин|Identifiant|Benutzername|Nome utente|Usuario|Login|로그인 ID|ログインID
Forgot password|Забыли пароль?|Mot de passe oublié ?|Passwort vergessen?|Password dimenticata?|¿Olvidaste tu contraseña?|Nie pamiętasz hasła?|비밀번호를 잊으셨나요?|パスワードを忘れた場合
Create an account|Создать аккаунт|Créer un compte|Konto erstellen|Crea un account|Crear una cuenta|Utwórz konto|계정 만들기|アカウントを作成
Create account|Создать аккаунт|Créer un compte|Konto erstellen|Crea un account|Crear cuenta|Utwórz konto|계정 만들기|アカウントを作成
3 to 32 letters, digits, or underscores. You sign in with it.|От 3 до 32 букв, цифр или подчёркиваний. Этот логин нужен для входа.|De 3 à 32 lettres, chiffres ou traits de soulignement. Utilisez-le pour vous connecter.|3 bis 32 Buchstaben, Ziffern oder Unterstriche. Damit meldest du dich an.|Da 3 a 32 lettere, numeri o trattini bassi. Usalo per accedere.|De 3 a 32 letras, números o guiones bajos. Lo usarás para entrar.|Od 3 do 32 liter, cyfr lub podkreślników. Użyjesz go do logowania.|영문자, 숫자, 밑줄로 3~32자. 로그인할 때 사용합니다.|英字、数字、アンダースコアで3～32文字。ログインに使います。
Repeat password|Повторите пароль|Confirmer le mot de passe|Passwort wiederholen|Ripeti la password|Repite la contraseña|Powtórz hasło|비밀번호 확인|パスワードを再入力
At least 8 characters, with a letter and a digit.|Минимум 8 символов, включая букву и цифру.|Au moins 8 caractères, avec une lettre et un chiffre.|Mindestens 8 Zeichen, darunter ein Buchstabe und eine Ziffer.|Almeno 8 caratteri, con una lettera e un numero.|Al menos 8 caracteres, con una letra y un número.|Co najmniej 8 znaków, w tym litera i cyfra.|영문자와 숫자를 포함하여 8자 이상 입력하세요.|英字と数字を含む8文字以上にしてください。
Create|Создать|Créer|Erstellen|Crea|Crear|Utwórz|만들기|作成
Already have an account|Уже есть аккаунт?|Déjà un compte ?|Schon ein Konto?|Hai già un account?|¿Ya tienes una cuenta?|Masz już konto?|이미 계정이 있나요?|すでにアカウントをお持ちですか？
New password|Новый пароль|Nouveau mot de passe|Neues Passwort|Nuova password|Nueva contraseña|Nowe hasło|새 비밀번호|新しいパスワード
Send link|Отправить ссылку|Envoyer le lien|Link senden|Invia link|Enviar enlace|Wyślij link|링크 보내기|リンクを送信
Back to sign in|Назад ко входу|Retour à la connexion|Zurück zur Anmeldung|Torna all'accesso|Volver al inicio de sesión|Wróć do logowania|로그인으로 돌아가기|ログインに戻る
Request another link|Запросить новую ссылку|Demander un autre lien|Neuen Link anfordern|Richiedi un altro link|Solicitar otro enlace|Poproś o nowy link|새 링크 요청|新しいリンクをリクエスト
Appearance & language|Тема и язык|Apparence et langue|Darstellung und Sprache|Aspetto e lingua|Aspecto e idioma|Wygląd i język|화면 및 언어|外観と言語
Theme|Тема|Thème|Design|Tema|Tema|Motyw|테마|テーマ
Dark|Тёмная|Sombre|Dunkel|Scuro|Oscuro|Ciemny|다크|ダーク
Light|Светлая|Clair|Hell|Chiaro|Claro|Jasny|라이트|ライト
Language|Язык|Langue|Sprache|Lingua|Idioma|Język|언어|言語
Choose the look and language of the interface. Saved on this device.|Выберите тему и язык интерфейса. Выбор сохраняется на этом устройстве.|Choisissez l'apparence et la langue de l'interface. Enregistré sur cet appareil.|Wähle Design und Sprache der Oberfläche. Auf diesem Gerät gespeichert.|Scegli l'aspetto e la lingua dell'interfaccia. Salvati su questo dispositivo.|Elige el aspecto y el idioma de la interfaz. Se guardan en este dispositivo.|Wybierz wygląd i język interfejsu. Ustawienia są zapisane na tym urządzeniu.|인터페이스의 화면과 언어를 선택하세요. 이 기기에 저장됩니다.|画面の外観と言語を選んでください。この端末に保存されます。
All types|Все типы|Tous les types|Alle Typen|Tutti i tipi|Todos los tipos|Wszystkie typy|전체 유형|すべての種類
Anime|Аниме|Anime|Anime|Anime|Anime|Anime|애니메이션|アニメ
Series|Сериалы|Séries|Serien|Serie|Series|Seriale|시리즈|シリーズ
Films|Фильмы|Films|Filme|Film|Películas|Filmy|영화|映画
Film|Фильм|Film|Film|Film|Película|Film|영화|映画
All|Все|Tout|Alle|Tutti|Todos|Wszystkie|전체|すべて
More genres|Другие жанры|Autres genres|Weitere Genres|Altri generi|Más géneros|Więcej gatunków|다른 장르|その他のジャンル
No recommendations match these filters.|По этим фильтрам рекомендаций нет.|Aucune recommandation ne correspond à ces filtres.|Keine Empfehlungen für diese Filter.|Nessun consiglio corrisponde ai filtri.|No hay recomendaciones con estos filtros.|Brak polecanych tytułów dla tych filtrów.|이 필터에 맞는 추천이 없습니다.|この条件に合うおすすめはありません。
Today|Сегодня|Aujourd'hui|Heute|Oggi|Hoy|Dziś|오늘|今日
Tomorrow|Завтра|Demain|Morgen|Domani|Mañana|Jutro|내일|明日
Day off|День без просмотра|Jour de repos|Freier Tag|Giorno libero|Día libre|Dzień wolny|시청하지 않는 날|視聴しない日
Nothing scheduled|Ничего не запланировано|Rien de prévu|Nichts geplant|Niente in programma|Nada programado|Nic nie zaplanowano|예정 없음|予定なし
No viewing scheduled|Просмотр не запланирован|Aucun visionnage prévu|Kein Ansehen geplant|Nessuna visione programmata|No hay visionados programados|Nie zaplanowano oglądania|시청 예정 없음|視聴予定なし
Schedule saved.|Расписание сохранено.|Planning enregistré.|Zeitplan gespeichert.|Programma salvato.|Horario guardado.|Harmonogram zapisany.|일정이 저장되었습니다.|予定を保存しました。
In the queue|В очереди|Dans la liste|In der Liste|Nella lista|En la lista|W kolejce|대기 목록에 있음|リストに追加済み
Add to queue|Добавить в очередь|Ajouter à la liste|Zur Liste hinzufügen|Aggiungi alla lista|Añadir a la lista|Dodaj do kolejki|대기 목록에 추가|リストに追加
Show less|Показать меньше|Afficher moins|Weniger anzeigen|Mostra meno|Mostrar menos|Pokaż mniej|간단히 보기|表示を減らす
Any time|В любое время|N'importe quand|Jederzeit|Qualsiasi ora|En cualquier momento|O dowolnej porze|언제든지|いつでも
Yesterday|Вчера|Hier|Gestern|Ieri|Ayer|Wczoraj|어제|昨日
hr|ч|h|Std.|h|h|godz.|시간|時間
min|мин|min|Min.|min|min|min|분|分
minute|минута|minute|Minute|minuto|minuto|minuta|분|分
minutes|минуты|minutes|Minuten|minuti|minutos|minuty|분|分
hour|час|heure|Stunde|ora|hora|godzina|시간|時間
hours|часы|heures|Stunden|ore|horas|godziny|시간|時間
day|день|jour|Tag|giorno|día|dzień|일|日
days|дней|jours|Tage|giorni|días|dni|일|日
episode|эпизод|épisode|Folge|episodio|episodio|odcinek|에피소드|エピソード
episodes|эпизоды|épisodes|Folgen|episodi|episodios|odcinki|에피소드|エピソード
season|сезон|saison|Staffel|stagione|temporada|sezon|시즌|シーズン
seasons|сезоны|saisons|Staffeln|stagioni|temporadas|sezony|시즌|シーズン
film|фильм|film|Film|film|película|film|영화|映画
films|фильмы|films|Filme|film|películas|filmy|영화|映画
Now|Сейчас|Maintenant|Jetzt|Adesso|Ahora|Teraz|지금|今すぐ
Everything in the queue is already watched.|Всё в очереди уже просмотрено.|Tout dans la liste a déjà été vu.|Alles in der Liste wurde bereits gesehen.|Hai già visto tutto nella lista.|Ya has visto todo lo de la lista.|Wszystko w kolejce zostało już obejrzane.|대기 목록의 모든 작품을 이미 시청했습니다.|リスト内の作品はすべて視聴済みです。
Nothing in the queue has a runtime to count yet.|Пока неизвестна длительность элементов в очереди.|Aucune durée n'est encore connue pour les titres de la liste.|Für die Titel in der Liste ist noch keine Laufzeit bekannt.|Non sono ancora note le durate dei titoli nella lista.|Aún no se conoce la duración de los títulos en la lista.|Nie znamy jeszcze czasu trwania tytułów w kolejce.|대기 목록에 재생 시간이 알려진 작품이 아직 없습니다.|リスト内の作品の再生時間がまだわかりません。
Set a viewing schedule to see your finish dates.|Задайте расписание просмотра, чтобы увидеть даты завершения.|Définissez un planning pour voir vos dates de fin.|Lege einen Zeitplan fest, um Enddaten zu sehen.|Imposta un programma per vedere quando finirai.|Configura un horario para ver cuándo terminarás.|Ustaw harmonogram, aby zobaczyć daty ukończenia.|완료 예정일을 보려면 시청 일정을 설정하세요.|見終わる予定日を表示するには視聴予定を設定してください。
Season ends|Конец сезона|Fin de la saison|Ende der Staffel|Fine della stagione|Fin de la temporada|Koniec sezonu|시즌 완료|シーズン完了
Queue ends|Конец очереди|Fin de la liste|Ende der Liste|Fine della lista|Fin de la lista|Koniec kolejki|목록 완료|リスト完了
Based on your schedule|По вашему расписанию|Selon votre planning|Basierend auf deinem Zeitplan|In base al tuo programma|Según tu horario|Na podstawie harmonogramu|설정한 일정 기준|設定した予定に基づく
Set a recurring schedule to forecast the rest of the queue.|Задайте постоянное расписание, чтобы увидеть прогноз для всей очереди.|Définissez un planning récurrent pour prévoir le reste de la liste.|Lege einen regelmäßigen Zeitplan fest, um den Rest der Liste zu planen.|Imposta un programma ricorrente per prevedere il resto della lista.|Configura un horario recurrente para prever el resto de la lista.|Ustaw powtarzalny harmonogram, aby zaplanować resztę kolejki.|목록 전체의 완료 시점을 예측하려면 반복 일정을 설정하세요.|リスト全体の完了日を予測するには定期的な予定を設定してください。
Could not reach the program.|Не удалось подключиться к приложению.|Impossible de joindre l'application.|Die Anwendung ist nicht erreichbar.|Impossibile raggiungere l'applicazione.|No se pudo conectar con la aplicación.|Nie udało się połączyć z aplikacją.|앱에 연결할 수 없습니다.|アプリに接続できません。
Something went wrong. Try again.|Что-то пошло не так. Попробуйте ещё раз.|Une erreur s'est produite. Réessayez.|Etwas ist schiefgelaufen. Bitte erneut versuchen.|Qualcosa è andato storto. Riprova.|Algo salió mal. Inténtalo de nuevo.|Coś poszło nie tak. Spróbuj ponownie.|문제가 발생했습니다. 다시 시도하세요.|問題が発生しました。もう一度お試しください。
Enter your login.|Введите логин.|Saisissez votre identifiant.|Benutzernamen eingeben.|Inserisci il nome utente.|Introduce tu usuario.|Wpisz login.|로그인 ID를 입력하세요.|ログインIDを入力してください。
Enter your current password.|Введите текущий пароль.|Saisissez votre mot de passe actuel.|Aktuelles Passwort eingeben.|Inserisci la password attuale.|Introduce tu contraseña actual.|Wpisz obecne hasło.|현재 비밀번호를 입력하세요.|現在のパスワードを入力してください。
Password: at least 8 characters.|Пароль должен содержать минимум 8 символов.|Le mot de passe doit comporter au moins 8 caractères.|Das Passwort muss mindestens 8 Zeichen haben.|La password deve avere almeno 8 caratteri.|La contraseña debe tener al menos 8 caracteres.|Hasło musi mieć co najmniej 8 znaków.|비밀번호는 8자 이상이어야 합니다.|パスワードは8文字以上にしてください。
Password: at least one letter and one digit.|Пароль должен содержать букву и цифру.|Le mot de passe doit contenir une lettre et un chiffre.|Das Passwort muss einen Buchstaben und eine Ziffer enthalten.|La password deve contenere una lettera e un numero.|La contraseña debe incluir una letra y un número.|Hasło musi zawierać literę i cyfrę.|비밀번호에 영문자와 숫자를 하나 이상 포함하세요.|パスワードには英字と数字をそれぞれ1つ以上含めてください。
The passwords do not match.|Пароли не совпадают.|Les mots de passe ne correspondent pas.|Die Passwörter stimmen nicht überein.|Le password non coincidono.|Las contraseñas no coinciden.|Hasła się nie zgadzają.|비밀번호가 일치하지 않습니다.|パスワードが一致しません。
The new passwords do not match.|Новые пароли не совпадают.|Les nouveaux mots de passe ne correspondent pas.|Die neuen Passwörter stimmen nicht überein.|Le nuove password non coincidono.|Las nuevas contraseñas no coinciden.|Nowe hasła się nie zgadzają.|새 비밀번호가 일치하지 않습니다.|新しいパスワードが一致しません。
Type your password to confirm.|Введите пароль для подтверждения.|Saisissez votre mot de passe pour confirmer.|Passwort zur Bestätigung eingeben.|Inserisci la password per confermare.|Escribe tu contraseña para confirmar.|Wpisz hasło, aby potwierdzić.|확인을 위해 비밀번호를 입력하세요.|確認のためパスワードを入力してください。
Saved|Сохранено|Enregistré|Gespeichert|Salvato|Guardado|Zapisano|저장됨|保存済み
Password changed. Other devices were signed out.|Пароль изменён. На других устройствах выполнен выход.|Mot de passe modifié. Les autres appareils ont été déconnectés.|Passwort geändert. Andere Geräte wurden abgemeldet.|Password cambiata. Gli altri dispositivi sono stati disconnessi.|Contraseña cambiada. Se cerró la sesión en otros dispositivos.|Hasło zmienione. Inne urządzenia zostały wylogowane.|비밀번호가 변경되었습니다. 다른 기기에서는 로그아웃되었습니다.|パスワードを変更しました。ほかの端末はログアウトされました。
This device|Это устройство|Cet appareil|Dieses Gerät|Questo dispositivo|Este dispositivo|To urządzenie|이 기기|この端末
Start with one of these|Начните с этих вариантов|Commencez par ces titres|Beginne mit diesen Titeln|Inizia da questi titoli|Empieza con estos títulos|Zacznij od tych tytułów|이 작품들부터 시작해 보세요|まずはこれらの作品から
Relevance|Релевантность|Pertinence|Relevanz|Pertinenza|Relevancia|Trafność|관련도|関連度
Rating|Рейтинг|Note|Bewertung|Valutazione|Valoración|Ocena|평점|評価
Newest|Новые|Plus récents|Neueste|Più recenti|Más recientes|Najnowsze|최신순|新しい順
Shortest|Короткие|Plus courts|Kürzeste|Più brevi|Más cortos|Najkrótsze|짧은 순|短い順
No titles match these filters.|По этим фильтрам ничего не найдено.|Aucun titre ne correspond à ces filtres.|Keine Titel passen zu diesen Filtern.|Nessun titolo corrisponde ai filtri.|No hay títulos que coincidan con estos filtros.|Żaden tytuł nie pasuje do filtrów.|이 필터에 맞는 작품이 없습니다.|この条件に合う作品はありません。
Enter at least two characters.|Введите хотя бы два символа.|Saisissez au moins deux caractères.|Mindestens zwei Zeichen eingeben.|Inserisci almeno due caratteri.|Introduce al menos dos caracteres.|Wpisz co najmniej dwa znaki.|두 글자 이상 입력하세요.|2文字以上入力してください。
No runtime yet|Длительность пока неизвестна|Durée encore inconnue|Laufzeit noch unbekannt|Durata ancora sconosciuta|Duración aún desconocida|Czas trwania nieznany|재생 시간 정보 없음|再生時間はまだ不明
Move up|Вверх|Monter|Nach oben|Sposta su|Subir|Przesuń w górę|위로 이동|上に移動
Move down|Вниз|Descendre|Nach unten|Sposta giù|Bajar|Przesuń w dół|아래로 이동|下に移動
Move to top|В начало|Tout en haut|Ganz nach oben|Sposta in cima|Mover al principio|Przesuń na początek|맨 위로 이동|一番上に移動
Move to bottom|В конец|Tout en bas|Ganz nach unten|Sposta in fondo|Mover al final|Przesuń na koniec|맨 아래로 이동|一番下に移動
Mark season watched|Отметить сезон просмотренным|Marquer la saison comme vue|Staffel als gesehen markieren|Segna stagione come vista|Marcar temporada como vista|Oznacz sezon jako obejrzany|시즌을 시청 완료로 표시|シーズンを視聴済みにする
Remove from queue|Удалить из очереди|Retirer de la liste|Aus der Liste entfernen|Rimuovi dalla lista|Quitar de la lista|Usuń z kolejki|대기 목록에서 제거|リストから削除
Marked as watched|Отмечено просмотренным|Marqué comme vu|Als gesehen markiert|Segnato come visto|Marcado como visto|Oznaczono jako obejrzane|시청 완료로 표시됨|視聴済みにしました
Window filled|Время заполнено|Créneau rempli|Zeitfenster gefüllt|Tempo esaurito|Tiempo completo|Czas wypełniony|시간이 모두 찼습니다|時間枠が埋まりました
Set a viewing budget to see what fits each day.|Задайте время просмотра, чтобы увидеть план на каждый день.|Définissez un temps de visionnage pour chaque jour.|Lege Sehzeiten fest, um den Tagesplan zu sehen.|Imposta il tempo di visione per ogni giorno.|Define el tiempo disponible para ver el plan diario.|Ustaw czas oglądania, aby zobaczyć plan na każdy dzień.|각 날짜에 무엇을 볼 수 있는지 확인하려면 시청 시간을 설정하세요.|各日に観られる作品を表示するには視聴時間を設定してください。
Over budget|Превышено время|Temps dépassé|Zeit überschritten|Tempo superato|Tiempo excedido|Przekroczony czas|설정한 시간을 초과함|予定時間を超過
Still assembling. Episodes will show up on their own.|Данные собираются. Эпизоды появятся автоматически.|Les données arrivent. Les épisodes apparaîtront automatiquement.|Daten werden geladen. Folgen erscheinen automatisch.|Dati in preparazione. Gli episodi appariranno automaticamente.|Recopilando datos. Los episodios aparecerán solos.|Dane są zbierane. Odcinki pojawią się automatycznie.|정보를 가져오는 중입니다. 에피소드는 자동으로 표시됩니다.|情報を取得中です。エピソードは自動的に表示されます。
The whole series is in the queue|Весь сериал в очереди|Toute la série est dans la liste|Die ganze Serie steht in der Liste|L'intera serie è nella lista|La serie completa está en la lista|Cały serial jest w kolejce|시리즈 전체가 대기 목록에 있습니다|シリーズ全体がリストにあります
Add the whole series|Добавить весь сериал|Ajouter toute la série|Ganze Serie hinzufügen|Aggiungi l'intera serie|Añadir toda la serie|Dodaj cały serial|시리즈 전체 추가|シリーズ全体を追加
Clear season|Снять отметки с сезона|Effacer les marques de la saison|Staffel zurücksetzen|Azzera stagione|Desmarcar temporada|Usuń oznaczenia sezonu|시즌 시청 기록 지우기|シーズンの視聴記録を消す
Season watched|Сезон просмотрен|Saison vue|Staffel gesehen|Stagione vista|Temporada vista|Sezon obejrzany|시즌 시청 완료|シーズン視聴済み
Watched up to here|Просмотрено до этого места|Vu jusqu'ici|Bis hier gesehen|Visto fino a qui|Visto hasta aquí|Obejrzano do tego miejsca|여기까지 시청함|ここまで視聴済み
Could not read the request.|Не удалось прочитать запрос.|Impossible de lire la demande.|Anfrage konnte nicht gelesen werden.|Impossibile leggere la richiesta.|No se pudo leer la solicitud.|Nie udało się odczytać żądania.|요청을 읽을 수 없습니다.|リクエストを読み取れません。
title|название|titre|Titel|titolo|título|tytuł|작품|作品
titles|названия|titres|Titel|titoli|títulos|tytuły|작품|作品
with no runtime|без известной длительности|sans durée connue|ohne bekannte Laufzeit|senza durata nota|sin duración conocida|bez znanego czasu trwania|재생 시간 정보 없음|再生時間が不明
shorter than one sitting like this|меньше одного такого сеанса|moins d'une séance de cette durée|kürzer als eine solche Sitzung|meno di una sessione così|menos de una sesión así|mniej niż jedna taka sesja|이 정도 시청 시간 한 번보다 짧음|この時間枠1回分より短い
about one sitting like this|примерно один такой сеанс|environ une séance de cette durée|etwa eine solche Sitzung|circa una sessione così|aproximadamente una sesión así|około jednej takiej sesji|이 정도 시청 시간 한 번 정도|この時間枠で約1回分
about|примерно|environ|etwa|circa|aproximadamente|około|약|約
sittings like this|таких сеансов|séances de cette durée|solche Sitzungen|sessioni così|sesiones así|takich sesji|이 정도 시청 시간|この時間枠での視聴回数
Today’s exception|Исключение на сегодня|Exception pour aujourd'hui|Ausnahme für heute|Eccezione di oggi|Excepción de hoy|Dzisiejszy wyjątek|오늘만 변경한 시간|今日だけの変更
on your schedule|по вашему расписанию|selon votre planning|laut deinem Zeitplan|secondo il tuo programma|según tu horario|zgodnie z harmonogramem|설정한 일정에 따라|設定した予定に従う
Choose how much time you have|Укажите, сколько у вас времени|Indiquez le temps dont vous disposez|Wähle deine verfügbare Zeit|Scegli quanto tempo hai|Indica cuánto tiempo tienes|Wybierz dostępny czas|여유 시간을 선택하세요|空き時間を選んでください
with Gloaming since|с Gloaming с|sur Gloaming depuis|bei Gloaming seit|su Gloaming dal|en Gloaming desde|w Gloaming od|Gloaming 사용 시작일|Gloamingの利用開始日
Titles without a runtime are left out.|Названия без известной длительности не учитываются.|Les titres sans durée connue ne sont pas pris en compte.|Titel ohne bekannte Laufzeit werden nicht berücksichtigt.|I titoli senza durata nota non vengono conteggiati.|No se incluyen los títulos sin duración conocida.|Tytuły bez znanego czasu trwania nie są uwzględniane.|재생 시간이 알려지지 않은 작품은 제외됩니다.|再生時間が不明な作品は含まれません。
runtime unknown|длительность неизвестна|durée inconnue|Laufzeit unbekannt|durata sconosciuta|duración desconocida|czas trwania nieznany|재생 시간 알 수 없음|再生時間不明
Episode count unknown|Число эпизодов неизвестно|Nombre d'épisodes inconnu|Folgenzahl unbekannt|Numero di episodi sconosciuto|Número de episodios desconocido|Liczba odcinków nieznana|에피소드 수 알 수 없음|エピソード数不明
min on average|мин в среднем|min en moyenne|Min. im Durchschnitt|min in media|min de media|min średnio|평균 분|平均分数
of|из|sur|von|su|de|z|중|中
planned|по плану|prévues|geplant|pianificati|planificados|planowane|계획한|予定
today|сегодня|aujourd'hui|heute|oggi|hoy|dziś|오늘|今日
Nothing yet this week|На этой неделе пока ничего|Rien cette semaine|Diese Woche noch nichts|Niente questa settimana|Aún nada esta semana|W tym tygodniu jeszcze nic|이번 주에는 아직 시청한 작품이 없습니다|今週はまだ視聴していません
Best:|Лучший результат:|Meilleur résultat :|Bestwert:|Migliore:|Mejor marca:|Najlepiej:|최고 기록:|最高記録：
Your best so far|Пока это ваш рекорд|Votre meilleur résultat|Dein bisheriger Bestwert|Il tuo record finora|Tu mejor marca hasta ahora|Twój dotychczasowy rekord|지금까지 최고 기록|これまでの最高記録
Watch something to start one|Посмотрите что-нибудь, чтобы начать серию|Regardez quelque chose pour commencer une série|Sieh dir etwas an, um eine Serie zu starten|Guarda qualcosa per iniziare una serie|Mira algo para iniciar una racha|Obejrzyj coś, aby rozpocząć serię|시청을 시작하면 연속 기록이 생깁니다|何か観ると連続記録が始まります
caught up|догнали|rattrapées|aufgeholt|recuperate|al día|nadrobiono|몰아본 분량|追いついた分
Week of|Неделя с|Semaine du|Woche vom|Settimana del|Semana del|Tydzień od|주 시작일|週の始まり
nothing|ничего|rien|nichts|niente|nada|nic|없음|なし
plan|план|objectif|Plan|piano|plan|plan|계획|予定
Nothing marked in this period yet. Episodes you mark as watched show up here; whole seasons marked at once count as caught up.|За этот период ничего не отмечено. Просмотренные эпизоды появятся здесь; целиком отмеченные сезоны считаются догнанными.|Rien de marqué sur cette période. Les épisodes vus apparaîtront ici ; les saisons marquées en entier comptent comme rattrapées.|In diesem Zeitraum wurde noch nichts markiert. Gesehene Folgen erscheinen hier; ganze Staffeln zählen als aufgeholt.|Nessuna visione segnata in questo periodo. Gli episodi visti appariranno qui; le stagioni segnate interamente risultano recuperate.|Todavía no hay visionados en este período. Los episodios vistos aparecerán aquí; las temporadas completas cuentan como puestas al día.|W tym okresie niczego nie oznaczono. Obejrzane odcinki pojawią się tutaj; całe sezony liczą się jako nadrobione.|이 기간에는 시청한 에피소드가 없습니다. 시청 완료로 표시한 에피소드가 여기에 나타납니다. 시즌 전체를 한 번에 표시하면 몰아보기로 계산됩니다.|この期間に視聴済みの記録はありません。視聴済みにしたエピソードがここに表示されます。シーズンをまとめて完了にすると、追いついた分として記録されます。
in 12 weeks|за 12 недель|en 12 semaines|in 12 Wochen|in 12 settimane|en 12 semanas|w 12 tygodniach|12주 동안|12週間で
a week|в неделю|par semaine|pro Woche|a settimana|por semana|na tydzień|주당|週あたり
a day|в день|par jour|pro Tag|al giorno|por día|dziennie|하루당|1日あたり
best: week of|лучше всего: неделя с|meilleur : semaine du|bestes Ergebnis: Woche vom|meglio: settimana del|mejor: semana del|najlepiej: tydzień od|가장 많았던 주|最多の週
best:|лучше всего:|meilleur :|bestes Ergebnis:|meglio:|mejor:|najlepiej:|최고:|最多：
with something watched in the last year|с просмотром за последний год|avec un visionnage sur la dernière année|mit angesehenen Inhalten im letzten Jahr|con visioni nell'ultimo anno|con visionados en el último año|z oglądaniem w ostatnim roku|지난 1년 동안 시청한 날|過去1年間で視聴した日
Your genres show up once you have watched something.|Ваши жанры появятся после первого просмотра.|Vos genres apparaîtront après un premier visionnage.|Deine Genres erscheinen nach dem ersten Ansehen.|I tuoi generi compariranno dopo la prima visione.|Tus géneros aparecerán después de ver algo.|Twoje gatunki pojawią się po pierwszym obejrzeniu.|시청을 시작하면 좋아하는 장르가 표시됩니다.|作品を観るとジャンルの傾向が表示されます。
Queue something with a known runtime to see a forecast.|Добавьте в очередь что-нибудь с известной длительностью, чтобы увидеть прогноз.|Ajoutez un titre avec une durée connue pour voir les prévisions.|Füge einen Titel mit bekannter Laufzeit hinzu, um die Prognose zu sehen.|Aggiungi un titolo con durata nota per vedere la previsione.|Añade un título de duración conocida para ver la previsión.|Dodaj tytuł o znanym czasie trwania, aby zobaczyć prognozę.|예측을 보려면 재생 시간이 알려진 작품을 대기 목록에 추가하세요.|予測を表示するには再生時間がわかる作品をリストに追加してください。
left in the queue|осталось в очереди|restantes dans la liste|noch in der Liste|rimanenti nella lista|restantes en la lista|pozostało w kolejce|대기 목록에 남음|リストに残り
At your real pace|В вашем темпе|À votre rythme réel|In deinem tatsächlichen Tempo|Al tuo ritmo reale|A tu ritmo real|W Twoim tempie|실제 시청 속도 기준|実際の視聴ペース
With your plan|По вашему плану|Selon votre programme|Mit deinem Plan|Con il tuo piano|Según tu plan|Według Twojego planu|설정한 계획 기준|設定した予定に基づく
min a day over|мин в день за|minutes par jour sur|Min. pro Tag über|min al giorno per|min al día durante|min dziennie przez|하루 평균 분, 지난|過去の1日平均（分）、期間
mark a few episodes and this fills in|отметьте несколько эпизодов, и прогноз появится|marquez quelques épisodes pour voir la prévision|markiere ein paar Folgen für eine Prognose|segna qualche episodio per vedere la previsione|marca algunos episodios para ver la previsión|oznacz kilka odcinków, aby zobaczyć prognozę|에피소드 몇 개를 시청 완료로 표시하면 예측이 나타납니다|エピソードをいくつか視聴済みにすると予測が表示されます
based on your viewing schedule|на основе расписания просмотра|selon votre planning de visionnage|basierend auf deinem Sehplan|in base al tuo programma di visione|según tu horario de visionado|na podstawie harmonogramu oglądania|시청 일정 기준|視聴予定に基づく
Right on plan.|Точно по плану.|Conforme au programme.|Genau im Plan.|Perfettamente in programma.|Justo según el plan.|Dokładnie zgodnie z planem.|계획대로입니다.|予定どおりです。
behind the plan.|позже плана.|de retard sur le programme.|hinter dem Plan.|in ritardo sul piano.|de retraso respecto al plan.|za planem.|계획보다 늦습니다.|予定より遅れています。
ahead of the plan.|раньше плана.|d'avance sur le programme.|vor dem Plan.|in anticipo sul piano.|de adelanto respecto al plan.|przed planem.|계획보다 빠릅니다.|予定より進んでいます。
Nothing yet. Mark an episode as watched and it lands here.|Пока ничего. Отметьте просмотренный эпизод, и он появится здесь.|Rien pour l'instant. Marquez un épisode comme vu pour le retrouver ici.|Noch nichts. Markiere eine Folge als gesehen, dann erscheint sie hier.|Ancora niente. Segna un episodio come visto e apparirà qui.|Todavía nada. Marca un episodio como visto y aparecerá aquí.|Na razie nic. Oznacz odcinek jako obejrzany, a pojawi się tutaj.|아직 기록이 없습니다. 에피소드를 시청 완료로 표시하면 여기에 나타납니다.|まだ記録はありません。エピソードを視聴済みにするとここに表示されます。
Finish a season or a film and it goes on this shelf.|Завершённый сезон или фильм появится на этой полке.|Terminez une saison ou un film pour le retrouver ici.|Beende eine Staffel oder einen Film, damit er hier erscheint.|Completa una stagione o un film per trovarlo qui.|Termina una temporada o película para verla aquí.|Ukończ sezon lub film, aby trafił na tę półkę.|시즌이나 영화를 완료하면 이 목록에 나타납니다.|シーズンや映画を見終えるとここに表示されます。
Once you watch something, this shows how it splits between series, anime, and films.|После первого просмотра здесь появится соотношение сериалов, аниме и фильмов.|Après un premier visionnage, vous verrez la répartition entre séries, anime et films.|Nach dem ersten Ansehen siehst du hier die Verteilung von Serien, Anime und Filmen.|Dopo la prima visione vedrai la ripartizione tra serie, anime e film.|Después de ver algo aparecerá aquí el reparto entre series, anime y películas.|Po pierwszym obejrzeniu zobaczysz podział na seriale, anime i filmy.|시청을 시작하면 시리즈, 애니메이션, 영화의 비율이 표시됩니다.|視聴を始めると、シリーズ、アニメ、映画の割合が表示されます。
Your most watched titles show up here.|Здесь появятся ваши самые просматриваемые названия.|Vos titres les plus regardés apparaîtront ici.|Deine meistgesehenen Titel erscheinen hier.|I titoli che guardi di più compariranno qui.|Aquí aparecerán los títulos que más ves.|Tutaj pojawią się najczęściej oglądane tytuły.|가장 많이 본 작품이 여기에 표시됩니다.|よく観た作品がここに表示されます。
Each square is a day. Mark episodes as watched and the days light up.|Каждый квадрат — день. Отмечайте эпизоды, чтобы увидеть свою активность.|Chaque carré représente un jour. Marquez des épisodes et les jours s'illumineront.|Jedes Quadrat steht für einen Tag. Markiere Folgen, damit die Tage aufleuchten.|Ogni quadrato è un giorno. Segna gli episodi e i giorni si coloreranno.|Cada cuadrado es un día. Marca episodios y los días se iluminarán.|Każdy kwadrat to dzień. Oznaczaj odcinki, a dni się podświetlą.|각 칸은 하루입니다. 에피소드를 시청 완료로 표시하면 해당 날짜에 색이 들어옵니다.|各マスは1日を表します。エピソードを視聴済みにすると、その日が色付きます。
Could not load watch history. Reload to try again.|Не удалось загрузить историю просмотра. Обновите страницу.|Impossible de charger l'historique. Actualisez la page.|Verlauf konnte nicht geladen werden. Seite neu laden.|Impossibile caricare la cronologia. Ricarica la pagina.|No se pudo cargar el historial. Recarga la página.|Nie udało się wczytać historii. Odśwież stronę.|시청 기록을 불러올 수 없습니다. 새로고침해 주세요.|視聴履歴を読み込めません。再読み込みしてください。
Drama|Драма|Drame|Drama|Dramma|Drama|Dramat|드라마|ドラマ
Comedy|Комедия|Comédie|Komödie|Commedia|Comedia|Komedia|코미디|コメディ
Action|Боевик|Action|Action|Azione|Acción|Akcja|액션|アクション
Crime|Криминал|Policier|Krimi|Crime|Crimen|Kryminał|범죄|犯罪
Adventure|Приключения|Aventure|Abenteuer|Avventura|Aventura|Przygoda|모험|アドベンチャー
Mystery|Мистика|Mystère|Mystery|Mistero|Misterio|Tajemnica|미스터리|ミステリー
Thriller|Триллер|Thriller|Thriller|Thriller|Suspense|Thriller|스릴러|スリラー
Romance|Романтика|Romance|Romantik|Romantico|Romance|Romans|로맨스|ロマンス
Fantasy|Фэнтези|Fantastique|Fantasy|Fantasy|Fantasía|Fantasy|판타지|ファンタジー
Science-Fiction|Научная фантастика|Science-fiction|Science-Fiction|Fantascienza|Ciencia ficción|Science fiction|SF|SF
Horror|Ужасы|Horreur|Horror|Horror|Terror|Horror|공포|ホラー
Seasons|Сезоны|Saisons|Staffeln|Stagioni|Temporadas|Sezony|시즌|シーズン
Season|Сезон|Saison|Staffel|Stagione|Temporada|Sezon|시즌|シーズン
Show all|Показать все|Tout afficher|Alle anzeigen|Mostra tutti|Mostrar todos|Pokaż wszystkie|모두 보기|すべて表示
Signed in|Вход выполнен|Connecté|Angemeldet|Accesso effettuato|Sesión iniciada|Zalogowano|로그인함|ログイン日時
Set a|Задайте|Définissez un|Lege einen|Imposta un|Configura un|Ustaw|설정하기|設定する
weekly schedule|недельное расписание|planning hebdomadaire|Wochenplan|programma settimanale|horario semanal|tygodniowy harmonogram|주간 일정|週間スケジュール
on the queue to compare with a plan.|для очереди, чтобы сравнить с планом.|sur la liste pour comparer au programme.|für die Liste fest, um mit dem Plan zu vergleichen.|per la lista per confrontarla con il piano.|para la lista para compararla con el plan.|dla kolejki, aby porównać ją z planem.|계획과 비교하려면 대기 목록에 설정하세요.|リストに設定して、予定と比較できます。
left|осталось|restants|übrig|rimanenti|restantes|pozostało|남음|残り
episodes left|эпизодов осталось|épisodes restants|Folgen übrig|episodi rimanenti|episodios restantes|odcinków pozostało|남은 에피소드|残りのエピソード
all episodes watched|все эпизоды просмотрены|tous les épisodes ont été vus|alle Folgen gesehen|tutti gli episodi visti|todos los episodios vistos|wszystkie odcinki obejrzane|모든 에피소드 시청 완료|すべてのエピソードを視聴済み
Next|Дальше|Suivant|Nächste|Prossimo|Siguiente|Następny|다음|次
Actions for|Действия с|Actions pour|Aktionen für|Azioni per|Acciones para|Działania dla|작품별 작업:|作品の操作：
ends at|закончится в|se termine à|endet um|termina alle|termina a las|kończy się o|종료 시간|終了時刻
free|свободно|libres|frei|liberi|libres|wolne|여유|空き
from later in the queue|из дальней очереди|pris plus loin dans la liste|von weiter hinten in der Liste|da più avanti nella lista|de más adelante en la lista|z dalszej części kolejki|대기 목록의 뒤쪽에서|リストの後半から
Nothing in the queue has a runtime to lay out yet.|У элементов очереди пока нет известной длительности.|Les titres de la liste n'ont pas encore de durée connue.|Für die Titel in der Liste ist noch keine Laufzeit bekannt.|I titoli nella lista non hanno ancora una durata nota.|Aún no se conoce la duración de los títulos en la lista.|Tytuły w kolejce nie mają jeszcze znanego czasu trwania.|대기 목록에 재생 시간이 알려진 작품이 아직 없습니다.|リスト内の作品の再生時間がまだわかりません。
{title} · {episode} runs {duration}, longer than this window.|{title} · {episode} длится {duration} — больше доступного времени.|{title} · {episode} dure {duration}, plus que le temps disponible.|{title} · {episode} dauert {duration} und ist länger als das Zeitfenster.|{title} · {episode} dura {duration}, più del tempo disponibile.|{title} · {episode} dura {duration}, más que el tiempo disponible.|{title} · {episode} trwa {duration}, dłużej niż dostępny czas.|{title} · {episode}은(는) {duration}이며 선택한 시간보다 깁니다.|{title} · {episode}は{duration}で、この時間枠より長くなります。
Make it|Увеличить до|Passer à|Auf|Imposta|Ampliar a|Zmień na|시간 늘리기|時間を延ばす
Next up: {title} · {episode} ({duration}). Fits if you stay {extra} longer.|Далее: {title} · {episode} ({duration}). Хватит времени, если добавить {extra}.|À suivre : {title} · {episode} ({duration}). Ajoutez {extra} pour le regarder.|Als Nächstes: {title} · {episode} ({duration}). Passt, wenn du {extra} länger bleibst.|A seguire: {title} · {episode} ({duration}). Aggiungi {extra} per includerlo.|A continuación: {title} · {episode} ({duration}). Añade {extra} para incluirlo.|Następne: {title} · {episode} ({duration}). Dodaj {extra}, aby się zmieściło.|다음: {title} · {episode} ({duration}). {extra} 더 있으면 볼 수 있습니다.|次は{title} · {episode}（{duration}）。あと{extra}あれば観られます。
Stay|Добавить|Rester|Bleib|Resta|Quedarse|Zostań|더 보기|延長する
longer|дополнительно|de plus|länger|in più|más|dłużej|더|長く
Fill {free} with {title} · {episode} ({duration})|Заполнить {free}: {title} · {episode} ({duration})|Remplir {free} avec {title} · {episode} ({duration})|{free} mit {title} · {episode} ({duration}) füllen|Riempi {free} con {title} · {episode} ({duration})|Llenar {free} con {title} · {episode} ({duration})|Wypełnij {free} tytułem {title} · {episode} ({duration})|남은 {free}에 {title} · {episode} ({duration}) 추가|残り{free}に{title} · {episode}（{duration}）を入れる
Add|Добавить|Ajouter|Hinzufügen|Aggiungi|Añadir|Dodaj|추가|追加
That is everything left in the queue.|Это всё, что осталось в очереди.|C'est tout ce qui reste dans la liste.|Das ist alles, was in der Liste übrig ist.|Questo è tutto ciò che resta nella lista.|Eso es todo lo que queda en la lista.|To wszystko, co pozostało w kolejce.|대기 목록의 남은 작품은 모두 표시했습니다.|リスト内の残りの作品は以上です。
The window is full.|Время заполнено.|Le créneau est rempli.|Das Zeitfenster ist voll.|Il tempo è esaurito.|El tiempo está completo.|Czas jest wypełniony.|시간이 모두 찼습니다.|時間枠が埋まりました。
30 min|30 мин|30 min|30 Min.|30 min|30 min|30 min|30분|30分
1 hr|1 ч|1 h|1 Std.|1 h|1 h|1 godz.|1시간|1時間
1.5 hr|1,5 ч|1,5 h|1,5 Std.|1,5 h|1,5 h|1,5 godz.|1시간 30분|1時間30分
2 hr|2 ч|2 h|2 Std.|2 h|2 h|2 godz.|2시간|2時間
3 hr|3 ч|3 h|3 Std.|3 h|3 h|3 godz.|3시간|3時間
Title type|Тип контента|Type de titre|Titeltyp|Tipo di titolo|Tipo de título|Typ tytułu|작품 유형|作品の種類
Last 7 days|Последние 7 дней|7 derniers jours|Letzte 7 Tage|Ultimi 7 giorni|Últimos 7 días|Ostatnie 7 dni|최근 7일|過去7日間
Last 30 days|Последние 30 дней|30 derniers jours|Letzte 30 Tage|Ultimi 30 giorni|Últimos 30 días|Ostatnie 30 dni|최근 30일|過去30日間
Last 12 weeks|Последние 12 недель|12 dernières semaines|Letzte 12 Wochen|Ultime 12 settimane|Últimas 12 semanas|Ostatnie 12 tygodni|최근 12주|過去12週間
Login: 3 to 32 characters, letters, digits, and underscore only.|Логин: от 3 до 32 символов, только буквы, цифры и подчёркивание.|Identifiant : de 3 à 32 caractères, lettres, chiffres et traits de soulignement uniquement.|Benutzername: 3 bis 32 Zeichen, nur Buchstaben, Ziffern und Unterstriche.|Nome utente: da 3 a 32 caratteri, solo lettere, numeri e trattini bassi.|Usuario: de 3 a 32 caracteres, solo letras, números y guiones bajos.|Login: od 3 do 32 znaków, tylko litery, cyfry i podkreślniki.|로그인 ID는 영문자, 숫자, 밑줄로 3~32자여야 합니다.|ログインIDは英字、数字、アンダースコアで3～32文字にしてください。
Title: 2 to 120 characters.|Название: от 2 до 120 символов.|Titre : de 2 à 120 caractères.|Titel: 2 bis 120 Zeichen.|Titolo: da 2 a 120 caratteri.|Título: de 2 a 120 caracteres.|Tytuł: od 2 do 120 znaków.|제목은 2~120자로 입력하세요.|タイトルは2～120文字で入力してください。
Year: from 1888 to 2100.|Год: от 1888 до 2100.|Année : de 1888 à 2100.|Jahr: von 1888 bis 2100.|Anno: dal 1888 al 2100.|Año: de 1888 a 2100.|Rok: od 1888 do 2100.|연도는 1888~2100으로 입력하세요.|年は1888～2100で入力してください。
Episodes: from 1 to 500.|Эпизоды: от 1 до 500.|Épisodes : de 1 à 500.|Folgen: von 1 bis 500.|Episodi: da 1 a 500.|Episodios: de 1 a 500.|Odcinki: od 1 do 500.|에피소드 수는 1~500으로 입력하세요.|エピソード数は1～500で入力してください。
Episode length: from 1 to 1440 minutes.|Длительность эпизода: от 1 до 1440 минут.|Durée d'un épisode : de 1 à 1 440 minutes.|Folgenlänge: 1 bis 1.440 Minuten.|Durata episodio: da 1 a 1440 minuti.|Duración del episodio: de 1 a 1440 minutos.|Długość odcinka: od 1 do 1440 minut.|에피소드 길이는 1~1440분으로 입력하세요.|エピソードの長さは1～1440分で入力してください。
Address saved. The Thursday letter will come here.|Адрес сохранён. Сюда будет приходить письмо по четвергам.|Adresse enregistrée. La lettre du jeudi arrivera ici.|Adresse gespeichert. Der Donnerstagsbrief kommt hier an.|Indirizzo salvato. Qui arriverà la lettera del giovedì.|Dirección guardada. Aquí llegará la carta del jueves.|Adres zapisany. Czwartkowy list przyjdzie tutaj.|주소가 저장되었습니다. 목요일 소식이 이곳으로 전송됩니다.|アドレスを保存しました。木曜日のお知らせが届きます。
Address removed.|Адрес удалён.|Adresse supprimée.|Adresse entfernt.|Indirizzo rimosso.|Dirección eliminada.|Adres usunięty.|주소가 삭제되었습니다.|アドレスを削除しました。
If that address exists, the letter has been sent.|Если адрес существует, письмо отправлено.|Si cette adresse existe, le courriel a été envoyé.|Falls die Adresse existiert, wurde die E-Mail versendet.|Se l'indirizzo esiste, l'e-mail è stata inviata.|Si la dirección existe, se ha enviado el correo.|Jeśli adres istnieje, wiadomość została wysłana.|해당 주소가 존재하면 메일을 보냈습니다.|該当するアドレスがあればメールを送信しました。
This link has expired. Request a new one.|Срок ссылки истёк. Запросите новую.|Ce lien a expiré. Demandez-en un nouveau.|Dieser Link ist abgelaufen. Fordere einen neuen an.|Il link è scaduto. Richiedine un altro.|Este enlace ha caducado. Solicita uno nuevo.|Link wygasł. Poproś o nowy.|링크가 만료되었습니다. 새 링크를 요청하세요.|リンクの有効期限が切れました。新しいリンクをリクエストしてください。
Letter:|Письмо:|Lettre :|Brief:|Lettera:|Carta:|List:|소식:|お知らせ：
Marked|Отмечено|Marqués|Markiert|Segnati|Marcados|Oznaczono|표시함|記録済み
Enjoy.|Приятного просмотра.|Bon visionnage.|Viel Spaß.|Buona visione.|Que disfrutes.|Miłego oglądania.|즐겁게 감상하세요.|視聴をお楽しみください。
Go to episode|Перейти к эпизоду|Aller à l'épisode|Zur Folge|Vai all'episodio|Ir al episodio|Przejdź do odcinka|에피소드로 이동|エピソードへ移動
Unmark episode|Снять отметку с эпизода|Retirer le marquage de l'épisode|Folge abwählen|Deseleziona episodio|Desmarcar episodio|Odznacz odcinek|에피소드 표시 해제|エピソードの記録を解除
Mark episode|Отметить эпизод|Marquer l'épisode|Folge markieren|Segna episodio|Marcar episodio|Oznacz odcinek|에피소드 표시|エピソードを記録
as watched|как просмотренный|comme vu|als gesehen|come visto|como visto|jako obejrzany|시청 완료로|視聴済みとして
Episode|Эпизод|Épisode|Folge|Episodio|Episodio|Odcinek|에피소드|エピソード
watched|просмотрено|vu|gesehen|visto|visto|obejrzano|시청 완료|視聴済み
Sort:|Сортировка:|Trier :|Sortieren:|Ordina:|Ordenar:|Sortuj:|정렬:|並べ替え：
That name is taken. Choose another.|Это имя занято. Выберите другое.|Ce nom est déjà pris. Choisissez-en un autre.|Dieser Name ist vergeben. Wähle einen anderen.|Questo nome è già usato. Scegline un altro.|Ese nombre ya está en uso. Elige otro.|Ta nazwa jest zajęta. Wybierz inną.|이미 사용 중인 이름입니다. 다른 이름을 선택하세요.|その名前はすでに使われています。別の名前を選んでください。
Wrong name or password.|Неверный логин или пароль.|Identifiant ou mot de passe incorrect.|Falscher Benutzername oder falsches Passwort.|Nome utente o password errati.|Usuario o contraseña incorrectos.|Nieprawidłowy login lub hasło.|로그인 ID 또는 비밀번호가 잘못되었습니다.|ログインIDまたはパスワードが違います。
Sign in first.|Сначала войдите.|Connectez-vous d'abord.|Bitte zuerst anmelden.|Accedi prima.|Primero inicia sesión.|Najpierw się zaloguj.|먼저 로그인하세요.|先にログインしてください。
No title matched that. Check the spelling.|Название не найдено. Проверьте написание.|Aucun titre trouvé. Vérifiez l'orthographe.|Kein Titel gefunden. Prüfe die Schreibweise.|Nessun titolo trovato. Controlla l'ortografia.|No se encontró el título. Revisa la ortografía.|Nie znaleziono tytułu. Sprawdź pisownię.|작품을 찾을 수 없습니다. 철자를 확인하세요.|作品が見つかりません。入力内容を確認してください。
The catalog is unavailable right now. Cards you already opened are still here.|Каталог сейчас недоступен. Ранее открытые карточки доступны.|Le catalogue est indisponible. Les fiches déjà ouvertes restent accessibles.|Der Katalog ist momentan nicht verfügbar. Bereits geöffnete Einträge bleiben zugänglich.|Il catalogo non è disponibile. Le schede già aperte restano accessibili.|El catálogo no está disponible. Las fichas abiertas siguen accesibles.|Katalog jest teraz niedostępny. Wcześniej otwarte karty nadal są dostępne.|지금은 카탈로그를 사용할 수 없습니다. 이전에 열어 본 카드에는 계속 접근할 수 있습니다.|現在カタログを利用できません。以前開いたカードは引き続き表示できます。
That title is already in the queue.|Это название уже в очереди.|Ce titre est déjà dans la liste.|Dieser Titel steht bereits in der Liste.|Questo titolo è già nella lista.|Este título ya está en la lista.|Ten tytuł jest już w kolejce.|이미 대기 목록에 있는 작품입니다.|その作品はすでにリストにあります。
Enter free time within seven days.|Укажите свободное время в пределах семи дней.|Indiquez un temps libre inférieur à sept jours.|Gib eine freie Zeit innerhalb von sieben Tagen ein.|Indica un tempo libero entro sette giorni.|Indica un tiempo libre de hasta siete días.|Podaj wolny czas nie dłuższy niż siedem dni.|여유 시간은 7일 이내로 입력하세요.|空き時間は7日以内で入力してください。
Too many attempts. Wait a minute.|Слишком много попыток. Подождите минуту.|Trop de tentatives. Attendez une minute.|Zu viele Versuche. Warte eine Minute.|Troppi tentativi. Attendi un minuto.|Demasiados intentos. Espera un minuto.|Za dużo prób. Poczekaj minutę.|시도 횟수가 너무 많습니다. 잠시 기다리세요.|試行回数が多すぎます。しばらくお待ちください。
Queue item not found.|Элемент очереди не найден.|Élément introuvable dans la liste.|Eintrag in der Liste nicht gefunden.|Elemento non trovato nella lista.|Elemento de la lista no encontrado.|Nie znaleziono elementu kolejki.|대기 목록의 항목을 찾을 수 없습니다.|リストの項目が見つかりません。
Something broke. Try again.|Произошла ошибка. Попробуйте ещё раз.|Une erreur s'est produite. Réessayez.|Etwas ist schiefgelaufen. Bitte erneut versuchen.|Si è verificato un errore. Riprova.|Ha ocurrido un error. Inténtalo de nuevo.|Wystąpił błąd. Spróbuj ponownie.|문제가 발생했습니다. 다시 시도하세요.|問題が発生しました。もう一度お試しください。
Choose a schedule to update.|Выберите расписание для изменения.|Choisissez un planning à modifier.|Wähle einen Zeitplan zum Bearbeiten.|Seleziona un programma da modificare.|Elige un horario para actualizar.|Wybierz harmonogram do zmiany.|변경할 일정을 선택하세요.|変更する予定を選んでください。
Enter 0 to 1440 minutes a day.|Укажите от 0 до 1440 минут в день.|Indiquez de 0 à 1 440 minutes par jour.|Gib 0 bis 1440 Minuten pro Tag ein.|Indica da 0 a 1440 minuti al giorno.|Indica de 0 a 1440 minutos al día.|Podaj od 0 do 1440 minut dziennie.|하루 0~1440분을 입력하세요.|1日あたり0～1440分を入力してください。
Enter 0 to 1440 minutes for today.|Укажите от 0 до 1440 минут на сегодня.|Indiquez de 0 à 1 440 minutes pour aujourd'hui.|Gib 0 bis 1440 Minuten für heute ein.|Indica da 0 a 1440 minuti per oggi.|Indica de 0 a 1440 minutos para hoy.|Podaj od 0 do 1440 minut na dziś.|오늘 시청 시간은 0~1440분으로 입력하세요.|今日の視聴時間は0～1440分で入力してください。
Enter 0 to 1440 minutes per day.|Укажите от 0 до 1440 минут в день.|Indiquez de 0 à 1 440 minutes par jour.|Gib 0 bis 1440 Minuten pro Tag ein.|Indica da 0 a 1440 minuti al giorno.|Indica de 0 a 1440 minutos al día.|Podaj od 0 do 1440 minut dziennie.|하루 0~1440분을 입력하세요.|1日あたり0～1440分を入力してください。
Enter a budget for each of the seven days.|Укажите время для каждого из семи дней.|Indiquez une durée pour chacun des sept jours.|Gib eine Zeit für jeden der sieben Tage ein.|Indica un tempo per ciascuno dei sette giorni.|Indica un tiempo para cada uno de los siete días.|Podaj czas dla każdego z siedmiu dni.|7일 각각의 시청 시간을 입력하세요.|7日間それぞれの視聴時間を入力してください。
Enter an email address.|Введите адрес электронной почты.|Saisissez une adresse e-mail.|Gib eine E-Mail-Adresse ein.|Inserisci un indirizzo email.|Introduce una dirección de correo.|Wpisz adres e-mail.|이메일 주소를 입력하세요.|メールアドレスを入力してください。
Move by at least one position.|Сдвиньте хотя бы на одну позицию.|Déplacez d'au moins une position.|Verschiebe um mindestens eine Position.|Sposta di almeno una posizione.|Mueve al menos una posición.|Przesuń o co najmniej jedną pozycję.|한 칸 이상 이동하세요.|1つ以上移動してください。
Name: letters, digits, and spaces.|Имя: используйте буквы, цифры и пробелы.|Nom : lettres, chiffres et espaces.|Name: Buchstaben, Ziffern und Leerzeichen.|Nome: lettere, numeri e spazi.|Nombre: letras, números y espacios.|Nazwa: litery, cyfry i spacje.|이름에는 문자, 숫자, 공백만 사용할 수 있습니다.|名前には文字、数字、スペースを使用できます。
Name: up to 40 characters.|Имя: не более 40 символов.|Nom : 40 caractères maximum.|Name: höchstens 40 Zeichen.|Nome: massimo 40 caratteri.|Nombre: máximo 40 caracteres.|Nazwa: maksymalnie 40 znaków.|이름은 최대 40자입니다.|名前は40文字以内にしてください。
Password is too long.|Пароль слишком длинный.|Le mot de passe est trop long.|Das Passwort ist zu lang.|La password è troppo lunga.|La contraseña es demasiado larga.|Hasło jest zbyt długie.|비밀번호가 너무 깁니다.|パスワードが長すぎます。
Pick a genre.|Выберите жанр.|Choisissez un genre.|Wähle ein Genre.|Scegli un genere.|Elige un género.|Wybierz gatunek.|장르를 선택하세요.|ジャンルを選択してください。
Say which way: up or down.|Укажите направление: вверх или вниз.|Indiquez le sens : haut ou bas.|Gib die Richtung an: hoch oder runter.|Indica la direzione: su o giù.|Indica la dirección: arriba o abajo.|Podaj kierunek: w górę lub w dół.|위 또는 아래 이동 방향을 지정하세요.|上または下の移動方向を指定してください。
That address is already in use.|Этот адрес уже используется.|Cette adresse est déjà utilisée.|Diese Adresse wird bereits verwendet.|Questo indirizzo è già in uso.|Esta dirección ya está en uso.|Ten adres jest już używany.|이미 사용 중인 이메일 주소입니다.|そのメールアドレスはすでに使われています。
The current password is wrong.|Текущий пароль неверен.|Le mot de passe actuel est incorrect.|Das aktuelle Passwort ist falsch.|La password attuale è errata.|La contraseña actual es incorrecta.|Obecne hasło jest nieprawidłowe.|현재 비밀번호가 틀렸습니다.|現在のパスワードが違います。
The new password is the same as the current one.|Новый пароль совпадает с текущим.|Le nouveau mot de passe est identique à l'ancien.|Das neue Passwort ist mit dem aktuellen identisch.|La nuova password è uguale a quella attuale.|La nueva contraseña es igual a la actual.|Nowe hasło jest takie samo jak obecne.|새 비밀번호가 현재 비밀번호와 같습니다.|新しいパスワードが現在のパスワードと同じです。
This series has several seasons. Open it and pick a season.|У сериала несколько сезонов. Откройте карточку и выберите сезон.|Cette série a plusieurs saisons. Ouvrez-la et choisissez une saison.|Diese Serie hat mehrere Staffeln. Öffne sie und wähle eine Staffel.|Questa serie ha più stagioni. Aprila e scegli una stagione.|Esta serie tiene varias temporadas. Ábrela y elige una.|Ten serial ma kilka sezonów. Otwórz go i wybierz sezon.|이 시리즈에는 여러 시즌이 있습니다. 작품 페이지에서 시즌을 선택하세요.|このシリーズには複数のシーズンがあります。作品ページでシーズンを選んでください。
Use Sign out for this device.|Для этого устройства используйте «Выйти».|Utilisez « Se déconnecter » pour cet appareil.|Verwende „Abmelden“ für dieses Gerät.|Usa «Esci» per questo dispositivo.|Usa «Cerrar sesión» para este dispositivo.|Dla tego urządzenia użyj „Wyloguj się”.|이 기기에서는 로그아웃을 사용하세요.|この端末ではログアウトを使ってください。
Popular in|Популярно в жанре|Populaire dans|Beliebt in|Popolare in|Popular en|Popularne w gatunku|해당 장르에서 인기|このジャンルで人気：
Like|Похоже на|Comme|Ähnlich wie|Simile a|Como|Podobne do|다음 작품과 비슷함|こちらに似ています：
available|доступно|disponibles|verfügbar|disponibili|disponibles|dostępne|사용 가능|利用可能
day off|день без просмотра|jour de repos|freier Tag|giorno libero|día libre|dzień wolny|시청하지 않는 날|視聴しない日
Year, episode count, and minutes per episode. A film is one episode.|Укажите год, число эпизодов и минут на эпизод. Фильм считается одним эпизодом.|Indiquez l'année, le nombre d'épisodes et les minutes par épisode. Un film compte pour un épisode.|Gib Jahr, Folgenzahl und Minuten pro Folge an. Ein Film zählt als eine Folge.|Indica anno, numero di episodi e minuti per episodio. Un film conta come un episodio.|Indica año, número de episodios y minutos por episodio. Una película cuenta como un episodio.|Podaj rok, liczbę odcinków i minuty na odcinek. Film liczy się jako jeden odcinek.|연도, 에피소드 수, 에피소드당 분을 입력하세요. 영화는 에피소드 하나로 계산합니다.|年、エピソード数、1話あたりの時間を入力してください。映画は1話として扱います。
Not in the catalog. Year, episode count, and minutes per episode. A film is one episode.|Не найдено в каталоге. Укажите год, число эпизодов и минут на эпизод. Фильм считается одним эпизодом.|Absent du catalogue. Indiquez l'année, le nombre d'épisodes et les minutes par épisode. Un film compte pour un épisode.|Nicht im Katalog. Gib Jahr, Folgenzahl und Minuten pro Folge an. Ein Film zählt als eine Folge.|Non presente nel catalogo. Indica anno, episodi e minuti per episodio. Un film conta come un episodio.|No está en el catálogo. Indica año, episodios y minutos por episodio. Una película cuenta como un episodio.|Nie ma go w katalogu. Podaj rok, liczbę odcinków i minuty na odcinek. Film liczy się jako jeden odcinek.|카탈로그에 없습니다. 연도, 에피소드 수, 에피소드당 분을 입력하세요. 영화는 에피소드 하나로 계산합니다.|カタログにありません。年、エピソード数、1話あたりの時間を入力してください。映画は1話として扱います。
The catalog did not answer. You can add your own card: year, episode count, and minutes per episode.|Каталог не ответил. Вы можете добавить свою карточку: год, число эпизодов и минут на эпизод.|Le catalogue ne répond pas. Vous pouvez créer votre propre fiche avec l'année, les épisodes et la durée.|Der Katalog antwortet nicht. Du kannst einen eigenen Eintrag mit Jahr, Folgenzahl und Laufzeit erstellen.|Il catalogo non risponde. Puoi creare una scheda con anno, episodi e durata.|El catálogo no responde. Puedes crear una ficha con año, episodios y duración.|Katalog nie odpowiada. Możesz dodać własną kartę z rokiem, liczbą odcinków i czasem trwania.|카탈로그가 응답하지 않습니다. 연도, 에피소드 수, 에피소드당 분을 입력하여 직접 카드를 만들 수 있습니다.|カタログが応答しません。年、エピソード数、1話あたりの時間を入力してカードを作成できます。
assembling|данные собираются|chargement des données|Daten werden geladen|dati in preparazione|recopilando datos|zbieranie danych|정보를 가져오는 중|情報を取得中
Whole series|Весь сериал|Toute la série|Ganze Serie|Intera serie|Serie completa|Cały serial|시리즈 전체|シリーズ全体
Drag|Перетащить|Déplacer|Ziehen|Trascina|Arrastrar|Przeciągnij|드래그|ドラッグ
with something on|с просмотром|avec du contenu vu|mit angesehenen Inhalten|con visioni|con visionados|z oglądaniem|시청한 날|視聴した日
in a year|за год|sur un an|in einem Jahr|in un anno|en un año|w ciągu roku|1년 동안|1年間で
longest streak|самая длинная серия|plus longue série|längste Serie|serie più lunga|racha más larga|najdłuższa seria|최장 연속 시청|最長連続視聴
Watched · click to unmark|Просмотрено · нажмите, чтобы снять отметку|Vu · cliquez pour annuler|Gesehen · klicken zum Abwählen|Visto · fai clic per annullare|Visto · haz clic para desmarcar|Obejrzane · kliknij, aby odznaczyć|시청 완료 · 클릭하여 해제|視聴済み・クリックして解除
`.trim().split('\n');
  const table = new Map();
  for (const row of rows) {
    const [key, ...values] = row.split('|');
    if (values.length !== codes.length - 1) throw new Error('Bad locale row: ' + key);
    table.set(key, values);
  }
  let locale = document.documentElement.lang;
  if (!codes.includes(locale)) locale = 'en';
  const index = codes.indexOf(locale) - 1;
  const t = (key) => index < 0 ? key : (table.get(key)?.[index] || key);
  const skip = 'script,style,svg,.try,.pick-name,.hit-name,.top-name,.q-name,.ep-name,.name,.title-head h1';
  function localize(root = document) {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const node = walk.currentNode;
      if (node.parentElement?.closest(skip)) continue;
      const source = node.nodeValue.trim();
      if (source && table.has(source) && t(source) !== source) node.nodeValue = node.nodeValue.replace(source, t(source));
    }
    const elements = root.querySelectorAll ? [root, ...root.querySelectorAll('[placeholder],[aria-label],[title]')] : [];
    for (const element of elements) {
      if (!(element instanceof Element)) continue;
      for (const attr of ['placeholder', 'aria-label', 'title']) {
        const source = element.getAttribute(attr);
        if (source && table.has(source) && t(source) !== source) element.setAttribute(attr, t(source));
      }
    }
    const title = document.querySelector('title');
    if (title && title.textContent.startsWith('Gloaming — ')) title.textContent = 'Gloaming — ' + t(title.textContent.slice(11));
  }
  function setTheme(theme) {
    const valid = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = valid;
    try { localStorage.setItem('gloaming.theme', valid); } catch { /* private mode */ }
  }
  function setLocale(code) {
    if (!codes.includes(code)) return;
    try { localStorage.setItem('gloaming.locale', code); } catch { /* private mode */ }
    location.reload();
  }
  window.gloamingPreferences = { languages, t, localize, setTheme, setLocale, get locale() { return locale; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => localize(), { once: true });
  else localize();
  const observer = new MutationObserver((mutations) => {
    for (const change of mutations) {
      for (const node of change.addedNodes) {
        if (node.nodeType === 1) localize(node);
        else if (node.nodeType === 3 && node.parentElement) localize(node.parentElement);
      }
      if (change.type === 'characterData' && change.target.parentElement && !change.target.parentElement.closest(skip)) {
        const source = change.target.nodeValue.trim();
        if (table.has(source) && t(source) !== source) change.target.nodeValue = change.target.nodeValue.replace(source, t(source));
      }
    }
  });
  document.addEventListener('DOMContentLoaded', () => observer.observe(document.body, { childList: true, characterData: true, subtree: true }), { once: true });
})();
