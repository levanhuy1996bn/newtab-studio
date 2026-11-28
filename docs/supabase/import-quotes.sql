-- Mango New Tab Studio · 34 châm ngôn Anh–Việt đang đi kèm tiện ích.
-- Chạy trong Supabase SQL Editor sau khi đã tạo public.quotes.
-- Câu được nhập ở dạng nháp. Đổi false thành true trong SELECT để xuất bản khi nhập.
-- ID ổn định. Chạy lại sẽ bỏ qua các câu đã nhập và giữ các chỉnh sửa đã lưu.

begin;

with seed(id, text_vi, text_en, source_vi, source_en) as (
  values
    -- small-steps
    ('4b28aa25-61f1-5dd4-aa78-484ae54b2974', 'Một bước nhỏ vẫn là một bước tiến.', 'A small step is still a step toward something.', 'Mango New Tab Studio', 'Mango New Tab Studio'),
    -- attention
    ('0e2ea5e2-5de5-561e-8d3c-6ae4be7ee8e1', 'Thử dành trọn sự chú tâm cho một việc và xem điều gì đổi khác.', 'Give one thing your full attention and see how it changes.', 'Mango New Tab Studio', 'Mango New Tab Studio'),
    -- room
    ('d8c0565f-3fb3-5d51-a0ae-d95f1eb0145d', 'Hãy chừa một khoảng nhỏ trong ngày để nghỉ ngơi.', 'Leave a little room in the day for doing nothing.', 'Mango New Tab Studio', 'Mango New Tab Studio'),
    -- begin-again
    ('64743771-325a-5bff-83a8-ca18037f2eba', 'Bạn có thể bắt đầu lại ngay trong hôm nay.', 'You can begin again before the day is over.', 'Mango New Tab Studio', 'Mango New Tab Studio'),
    -- slow-work
    ('f96a8c63-814d-59b2-8c2b-8f4806bbb2a5', 'Có những điều lớn lên tốt hơn khi được cho thời gian.', 'Some things grow better when you give them time.', 'Mango New Tab Studio', 'Mango New Tab Studio'),
    -- curiosity
    ('3e6fd6e9-9cb0-55bf-91c7-cd200f6b26d8', 'Một câu hỏi hay có thể làm ngày bình thường trở nên thú vị.', 'A good question can make an ordinary day interesting.', 'Mango New Tab Studio', 'Mango New Tab Studio'),
    -- make-space
    ('9bdc334c-71a5-5b30-907a-54e51da1abaa', 'Hãy dành chỗ cho những điều bạn muốn giữ lại.', 'Make space for whatever you hope to keep.', 'Mango New Tab Studio', 'Mango New Tab Studio'),
    -- choose-one
    ('fc353317-a558-5a0a-9b3c-ecb5eecc7ed2', 'Chọn một việc bạn có thể hoàn thành, rồi bắt đầu làm.', 'Choose one thing you can finish, then give it a start.', 'Mango New Tab Studio', 'Mango New Tab Studio'),
    -- scripture-rock
    ('e4fa3660-c003-5a60-80c1-b7fb8a843d19', 'Anh là Phêrô, nghĩa là Tảng Ðá, trên tảng đá này, Thầy sẽ xây Hội Thánh của Thầy, và quyền lực tử thần sẽ không thắng nổi. Thầy sẽ trao cho anh chìa khóa Nước Trời: dưới đất, anh cầm buộc điều gì, trên trời cũng sẽ cầm buộc như vậy; dưới đất anh tháo cởi điều gì, trên trời cũng sẽ tháo cởi như vậy.', 'I also tell you that you are Peter, and on this rock I will build my assembly, and the gates of Hades will not prevail against it. I will give to you the keys of the Kingdom of Heaven, and whatever you bind on earth will have been bound in heaven; and whatever you release on earth will have been released in heaven.”', 'Mt 16,18–19', 'Matthew 16:18–19'),
    -- scripture-higher-ways
    ('d9480936-a175-5c19-b666-7974ea46f0e2', 'Satan, lui lại đàng sau Thầy! Anh cản lối Thầy, vì tư tưởng của anh không phải là tư tưởng của Thiên Chúa, mà là của loài người. Ý tưởng ta chẳng phải ý tưởng các ngươi, đường lối các ngươi chẳng phải đường lối ta. Vì các tầng trời cao hơn đất bao nhiêu, thì đường lối ta cao hơn đường lối các ngươi cũng bấy nhiêu.', 'But he turned and said to Peter, “Get behind me, Satan! You are a stumbling block to me, for you are not setting your mind on the things of God, but on the things of men.” “For my thoughts are not your thoughts, and your ways are not my ways,” says the LORD. “For as the heavens are higher than the earth, so are my ways higher than your ways, and my thoughts than your thoughts.', 'Mt 16,23; Is 55,8–9', 'Matthew 16:23; Isaiah 55:8–9'),
    -- scripture-the-way
    ('65c4ab08-8f4d-5a7f-915f-8818fd835e63', 'Chính Thầy là con đường là sự thật và là sự sống. Không ai có thể đến với Chúa Cha mà không qua Thầy.', 'Jesus said to him, “I am the way, the truth, and the life. No one comes to the Father, except through me.', 'Ga 14,6', 'John 14:6'),
    -- scripture-see-the-father
    ('fa39afc5-b975-59ca-af95-7064926294e7', 'Ai thấy Thầy là thấy Chúa Cha.', 'Jesus said to him, “Have I been with you such a long time, and do you not know me, Philip? He who has seen me has seen the Father. How do you say, ‘Show us the Father’?', 'Ga 14,9', 'John 14:9'),
    -- scripture-believe
    ('ffb6a861-2074-5cd7-8540-37bca7f04085', 'Vì đã thấy Thầy, nên anh tin. Phúc thay những người không thấy mà tin!', 'Jesus said to him, “Because you have seen me, you have believed. Blessed are those who have not seen and have believed.”', 'Ga 20,29', 'John 20:29'),
    -- scripture-water-and-spirit
    ('1195f0ea-f22b-5d6f-85e0-1ccf286b2aca', 'Không ai có thể vào Nước Thiên Chúa, nếu không sinh ra bởi nước và Thần Khí. Cái bởi xác thịt sinh ra là xác thịt ; cái bởi Thần Khí sinh ra là thần khí.', 'Jesus answered, “Most certainly I tell you, unless one is born of water and Spirit, he can’t enter into God’s Kingdom. That which is born of the flesh is flesh. That which is born of the Spirit is spirit.', 'Ga 3,5–6', 'John 3:5–6'),
    -- scripture-faith-and-doubt
    ('39b3da26-f47f-55fd-be3e-4d0d861dbe7b', 'Người đâu mà kém tin vậy! Sao lại hoài nghi?', 'Immediately Jesus stretched out his hand, took hold of him, and said to him, “You of little faith, why did you doubt?”', 'Mt 14,31', 'Matthew 14:31'),
    -- scripture-from-within
    ('0677ca0d-81d0-5ac5-bab6-b08a7ba56feb', 'Cái gì từ trong con người xuất ra, cái đó mới làm cho con người ra ô uế. Vì từ bên trong, từ lòng người, phát xuất những ý định xấu: tà dâm, trộm cắp, giết người, ngoại tình, tham lam, độc ác, xảo trá, trác táng, ganh tị, phỉ báng, kiêu ngạo, ngông cuồng. Tất cả những điều xấu xa đó đều từ bên trong xuất ra, và làm cho con người ra ô uế', 'He said, “That which proceeds out of the man, that defiles the man. For from within, out of the hearts of men, proceed evil thoughts, adulteries, sexual sins, murders, thefts, covetings, wickedness, deceit, lustful desires, an evil eye, blasphemy, pride, and foolishness. All these evil things come from within and defile the man.”', 'Mc 7,20–23', 'Mark 7:20–23'),
    -- scripture-one-flesh
    ('650b7e77-9138-5f48-bd91-dd213e536529', 'Vì thế, người ta sẽ lìa cha mẹ mà gắn bó với vợ mình, và cả hai sẽ thành một xương một thịt. Như vậy, họ không còn là hai, nhưng chỉ là một xương một thịt. Vậy, sự gì Thiên Chúa đã phối hợp, loài người không được phân ly.', 'and said, ‘For this cause a man shall leave his father and mother, and shall be joined to his wife; and the two shall become one flesh’? So that they are no more two, but one flesh. What therefore God has joined together, don’t let man tear apart.”', 'Mt 19,5–6', 'Matthew 19:5–6'),
    -- scripture-marriage
    ('985b89c6-ad31-55dd-8580-8c7f270630fe', 'Ngoại trừ trường hợp hôn nhân bất hợp pháp, ai rẫy vợ là đẩy vợ đến chỗ ngoại tình; và ai cưới người đàn bà bị rẫy, thì cũng phạm tội ngoại tình.', 'but I tell you that whoever puts away his wife, except for the cause of sexual immorality, makes her an adulteress; and whoever marries her when she is put away commits adultery.', 'Mt 5,32', 'Matthew 5:32'),
    -- scripture-cause-of-stumbling
    ('55949a63-1e48-59ec-9bd5-bda4090f8a8a', 'Nếu mắt phải của anh làm cớ cho anh sa ngã, thì hãy móc mà ném đi. Vì thà mất một phần thân thể, còn hơn là toàn thân bị ném vào hỏa ngục. Nếu tay phải của anh làm cớ cho anh sa ngã, thì hãy chặt mà ném đi. Vì thà mất một phần thân thể, còn hơn là toàn thân phải sa hỏa ngục.', 'If your right eye causes you to stumble, pluck it out and throw it away from you. For it is more profitable for you that one of your members should perish than for your whole body to be cast into Gehenna. If your right hand causes you to stumble, cut it off, and throw it away from you. For it is more profitable for you that one of your members should perish, than for your whole body to be cast into Gehenna.', 'Mt 5,29–30', 'Matthew 5:29–30'),
    -- scripture-ask-seek-knock
    ('66d0dd56-ee93-5ac3-afaa-67a517abfc49', 'Anh em cứ xin thì sẽ được, cứ tìm thì sẽ thấy, cứ gõ cửa thì sẽ mở cho. Vì hễ ai xin thì nhận được, ai tìm thì thấy, ai gõ cửa thì sẽ mở cho.', '“Ask, and it will be given you. Seek, and you will find. Knock, and it will be opened for you. For everyone who asks receives. He who seeks finds. To him who knocks it will be opened.', 'Mt 7,7–8', 'Matthew 7:7–8'),
    -- scripture-humility
    ('90f6640f-945b-5aca-acf9-4c9efdbb7237', 'Ai tự nhấc mình lên sẽ phải hạ xuống, ai tự hạ mình xuống sẽ được nhấc lên.', 'Whoever exalts himself will be humbled, and whoever humbles himself will be exalted.', 'Mt 23,12', 'Matthew 23:12'),
    -- scripture-seventy-times-seven
    ('2d3c7ed2-11b8-597d-962e-0e428e994e15', 'Thưa Thầy, nếu anh em con cứ xúc phạm đến con, thì con phải tha đến mấy lần? Có phải bảy lần không?" Đức Giêsu đáp: "Thầy không bảo là đến bảy lần, nhưng là đến bảy mươi lần bảy".', 'Then Peter came and said to him, “Lord, how often shall my brother sin against me, and I forgive him? Until seven times?” Jesus said to him, “I don’t tell you until seven times, but, until seventy times seven.', 'Mt 18,21–22', 'Matthew 18:21–22'),
    -- scripture-call-to-repentance
    ('83ce52a9-5935-57d8-afee-0a340d8ec077', 'Ta đến không phải để kêu mời người công chính, nhưng để gọi kẻ tội lỗi ăn năn hối cải.', 'I have not come to call the righteous, but sinners, to repentance.”', 'Lc 5,32', 'Luke 5:32'),
    -- scripture-the-day-or-hour
    ('74cf7261-7318-53e5-8621-65affc6729f7', 'Còn về ngày hay giờ thì không ai biết được, ngay cả các thiên sứ trên trời hay Người Con cũng không. Chỉ có Chúa Cha biết mà thôi.', '“But of that day or that hour no one knows—not even the angels in heaven, nor the Son, but only the Father.', 'Mc 13,32', 'Mark 13:32'),
    -- scripture-mercy
    ('96707460-4cc2-51af-88c3-f42d07e7edd7', 'Ta muốn lòng nhân chứ không cần lễ tế', 'I desire mercy, and not sacrifice', 'Mt 9,13', 'Matthew 9:13 (excerpt)'),
    -- scripture-forgive-others
    ('6c9a0f85-266c-55d0-a03e-04ddcf1da972', 'Hãy tha thứ cho người khác như Chúa đã tha thứ cho bạn. Vì nếu bạn tha thứ cho người có lỗi với bạn thì Cha bạn ở trên trời cũng sẽ tha lỗi cho bạn.', 'And be kind to one another, tender hearted, forgiving each other, just as God also in Christ forgave you. “For if you forgive men their trespasses, your heavenly Father will also forgive you.', 'Ep 4,32; Mt 6,14', 'Ephesians 4:32; Matthew 6:14'),
    -- scripture-resurrection-and-life
    ('bfb59204-e0b3-5ace-87ec-b363bf35f258', 'Chính Thầy là sự sống lại và là sự sống. Ai tin vào Thầy, thì dù đã chết, cũng sẽ được sống. Ai sống và tin vào Thầy, sẽ không bao giờ phải chết.', 'Jesus said to her, “I am the resurrection and the life. He who believes in me will still live, even if he dies. Whoever lives and believes in me will never die. Do you believe this?”', 'Ga 11,25–26', 'John 11:25–26'),
    -- scripture-lost-and-found
    ('e0150053-bab7-59f0-8ce8-6be81981c71b', 'Con à, lúc nào con cũng ở với cha, tất cả những gì của cha đều là của con. Nhưng chúng ta phải ăn mừng, phải vui vẻ, vì em con đây đã chết mà nay lại sống, đã mất mà nay lại tìm thấy.', '“He said to him, ‘Son, you are always with me, and all that is mine is yours. But it was appropriate to celebrate and be glad, for this, your brother, was dead, and is alive again. He was lost, and is found.’”', 'Lc 15,31–32', 'Luke 15:31–32'),
    -- scripture-do-not-worry
    ('d3f3411c-a259-5726-844d-96f7dfdb35f8', 'Anh em đừng lo lắng về ngày mai: ngày mai, cứ để ngày mai lo. Ngày nào có cái khổ của ngày ấy', 'Therefore don’t be anxious for tomorrow, for tomorrow will be anxious for itself. Each day’s own evil is sufficient.', 'Mt 6,34', 'Matthew 6:34'),
    -- scripture-speck-and-beam
    ('863e6b37-0101-5576-a61b-fcc64c6655fd', 'Sao anh thấy cái rác trong con mắt của người anh em, mà cái xà trong con mắt của chính mình thì lại không để ý tới?', 'Why do you see the speck that is in your brother’s eye, but don’t consider the beam that is in your own eye?', 'Mt 7,3', 'Matthew 7:3'),
    -- scripture-do-not-judge
    ('73818c1d-7c16-5d46-96b0-ef275d96c450', 'Anh em đừng xét đoán, thì anh em sẽ không bị Thiên Chúa xét đoán. Anh em đừng lên án, thì sẽ không bị Thiên Chúa lên án. Hãy tha thứ, thì sẽ được Thiên Chúa thứ tha', 'Don’t judge, and you won’t be judged. Don’t condemn, and you won’t be condemned. Set free, and you will be set free.', 'Lc 6,37', 'Luke 6:37'),
    -- scripture-yes-and-no
    ('1e37eaab-c298-5047-be2e-a7705e8aea47', 'Hễ ''có'' thì phải nói ''có'', ''không'' thì phải nói ''không''. Thêm thắt điều gì là do ác quỷ', 'But let your ‘Yes’ be ‘Yes’ and your ‘No’ be ‘No.’ Whatever is more than these is of the evil one.', 'Mt 5,37', 'Matthew 5:37'),
    -- scripture-give-in-secret
    ('6351a56c-0493-5183-b2f0-c5d8eb233472', 'Còn anh, khi bố thí, đừng cho tay trái biết việc tay phải làm, để việc anh bố thí được kín đáo. Và Cha của anh, Đấng thấu suốt những gì kín đáo, sẽ trả lại cho anh.', 'But when you do merciful deeds, don’t let your left hand know what your right hand does, so that your merciful deeds may be in secret, then your Father who sees in secret will reward you openly.', 'Mt 6,3–4', 'Matthew 6:3–4'),
    -- scripture-fast-in-secret
    ('4f01811f-539e-5cd7-bb81-07c0c2f2b49e', 'Hãy rửa mặt cho sạch, chải đầu cho thơm, để không ai thấy là anh ăn chay ngoại trừ Cha của anh, Đấng hiện diện nơi kín đáo. Và Cha của anh, Đấng thấu suốt những gì kín đáo, sẽ trả lại cho anh', 'But you, when you fast, anoint your head and wash your face, so that you are not seen by men to be fasting, but by your Father who is in secret; and your Father, who sees in secret, will reward you.', 'Mt 6,17–18', 'Matthew 6:17–18')
)
insert into public.quotes (id, text_vi, text_en, source_vi, source_en, published)
select id::uuid, text_vi, text_en, source_vi, source_en, false
from seed
where true
on conflict (id) do nothing;

commit;
