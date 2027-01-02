import WidgetKit
import SwiftUI
import ActivityKit

struct Eintrag: TimelineEntry { let date: Date; let s: Stand }

struct Geber: TimelineProvider {
    func placeholder(in: Context) -> Eintrag { Eintrag(date: .now, s: Stand(score: 64, kcal: 1420, p: 118, water: 1.5, steps: 6400, training: "Push")) }
    func getSnapshot(in c: Context, completion: @escaping (Eintrag) -> Void) { completion(c.isPreview ? placeholder(in: c) : Eintrag(date: .now, s: .lesen())) }
    func getTimeline(in: Context, completion: @escaping (Timeline<Eintrag>) -> Void) {
        let morgen = Calendar.current.startOfDay(for: .now).addingTimeInterval(86400 + 60)
        completion(Timeline(entries: [Eintrag(date: .now, s: .lesen())], policy: .after(morgen)))
    }
}

struct Ring: View {
    let wert: Double, f: Farbwelt
    var body: some View {
        Canvas { x, g in
            let m = CGPoint(x: g.width / 2, y: g.height / 2), r = min(g.width, g.height) / 2, n = 48
            for i in 0..<n {
                let a = Double(i) / Double(n) * 2 * .pi - .pi / 2, an = Double(i) / Double(n) < wert
                var p = Path()
                p.move(to: CGPoint(x: m.x + cos(a) * r * 0.80, y: m.y + sin(a) * r * 0.80))
                p.addLine(to: CGPoint(x: m.x + cos(a) * r, y: m.y + sin(a) * r))
                x.stroke(p, with: .color(an ? (i % 5 == 0 ? f.hell : f.a) : f.a.opacity(0.22)), lineWidth: an ? 3 : 1.6)
            }
        }
    }
}

struct Zeile: View {
    let n: String, v: String, q: Double, c: Color
    var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            HStack { Text(n).foregroundStyle(.secondary); Spacer(minLength: 4); Text(v).fontWeight(.semibold) }.font(.caption).lineLimit(1)
            GeometryReader { g in
                ZStack(alignment: .leading) { Capsule().fill(c.opacity(0.2)); Capsule().fill(c).frame(width: g.size.width * min(1, max(0, q))) }
            }.frame(height: 5)
        }
    }
}

struct Ansicht: View {
    @Environment(\.widgetFamily) var art
    let s: Stand
    func z(_ v: Double, _ n: Int = 0) -> String { v.formatted(.number.precision(.fractionLength(0...n)).locale(ort)) }
    var ringMitte: some View {
        ZStack { Ring(wert: Double(s.score) / 100, f: Farbwelt(s.look)); Text("\(s.score)%").font(.ox(25)).minimumScaleFactor(0.6).padding(14) }
    }
    var body: some View {
        let f = Farbwelt(s.look)
        Group {
            switch art {
            case .accessoryCircular:
                Gauge(value: Double(min(100, s.score)), in: 0...100) { Text(tx("Tag|Day|Día")) } currentValueLabel: { Text("\(s.score)") }.gaugeStyle(.accessoryCircular)
            case .accessoryRectangular:
                VStack(alignment: .leading) {
                    Text(s.trainPlan && !s.trainDone && !s.training.isEmpty ? tx("Heute|Today|Hoy") + ": \(s.training)" : tx("Tagesstand|Today|Tu día") + " \(s.score) %").font(.headline).lineLimit(1)
                    Text("\(z(s.p)) / \(z(s.zp)) g " + tx("Protein|Protein|Proteína")).lineLimit(1)
                    Text("\(z(s.water, 2)) / \(z(s.zwater, 2)) l " + tx("Wasser|Water|Agua")).lineLimit(1)
                }.frame(maxWidth: .infinity, alignment: .leading)
            case .systemMedium:
                HStack(spacing: 16) {
                    ringMitte.frame(width: 104, height: 104)
                    VStack(spacing: 7) {
                        Zeile(n: tx("Kalorien|Calories|Calorías"), v: "\(z(s.kcal)) / \(z(s.zkcal))", q: s.kcal / max(1, s.zkcal), c: f.a)
                        Zeile(n: tx("Protein|Protein|Proteína"), v: "\(z(s.p)) / \(z(s.zp)) g", q: s.p / max(1, s.zp), c: f.a)
                        Zeile(n: tx("Schritte|Steps|Pasos"), v: z(s.steps), q: s.steps / max(1, s.zsteps), c: f.a)
                        HStack(spacing: 8) {
                            Zeile(n: tx("Wasser|Water|Agua"), v: "\(z(s.water, 2)) / \(z(s.zwater, 2)) l", q: s.water / max(0.1, s.zwater), c: f.kalt)
                            Button(intent: WasserIntent()) { Image(systemName: "drop.fill").foregroundStyle(f.grund).padding(7).background(f.kalt, in: Circle()) }
                                .buttonStyle(.plain).accessibilityLabel(tx("Ein Glas Wasser eintragen|Add a glass of water|Anotar un vaso de agua"))
                        }
                    }
                }
            default:
                VStack(spacing: 6) {
                    ringMitte
                    Text(s.trainPlan && !s.trainDone && !s.training.isEmpty ? tx("Heute|Today|Hoy") + ": \(s.training)" : s.trainDone ? tx("Training geschafft|Workout done|Entreno hecho") : "\(z(s.p)) g " + tx("Protein|Protein|Proteína")).font(.caption).fontWeight(.semibold).lineLimit(1).minimumScaleFactor(0.7)
                }
            }
        }
        .foregroundStyle(.white)
        .containerBackground(for: .widget) { RadialGradient(colors: [f.a.opacity(0.22), f.grund], center: .topLeading, startRadius: 0, endRadius: 260).background(f.grund) }
    }
}

struct TagesWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "tag", provider: Geber()) { Ansicht(s: $0.s) }
            .configurationDisplayName(tx("Tagesstand|Today|Tu día")).description(tx("Dein Tag auf einen Blick, Wasser mit einem Tipp.|Your day at a glance, water with one tap.|Tu día de un vistazo, agua con un toque."))
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular, .accessoryRectangular])
    }
}

struct PauseWidget: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: PauseAttribute.self) { k in
            let f = Farbwelt(Stand.lesen().look)
            HStack(spacing: 14) {
                Image(systemName: "timer").font(.title2).foregroundStyle(f.a)
                VStack(alignment: .leading, spacing: 5) {
                    Text(tx("Pause|Rest|Descanso")).font(.caption).foregroundStyle(.secondary)
                    Text(k.attributes.uebung).font(.headline).lineLimit(1)
                    ProgressView(timerInterval: k.state.start...k.state.ende, countsDown: true, label: { EmptyView() }, currentValueLabel: { EmptyView() }).tint(f.a)
                }
                Text(timerInterval: k.state.start...k.state.ende, countsDown: true).font(.ox(34)).monospacedDigit().multilineTextAlignment(.trailing).frame(width: 84)
            }
            .padding(16).foregroundStyle(.white).activityBackgroundTint(f.grund).activitySystemActionForegroundColor(f.a)
        } dynamicIsland: { k in
            let f = Farbwelt(Stand.lesen().look), zeit = k.state.start...k.state.ende
            return DynamicIsland {
                DynamicIslandExpandedRegion(.leading) { Image(systemName: "timer").font(.title2).foregroundStyle(f.a) }
                DynamicIslandExpandedRegion(.trailing) { Text(timerInterval: zeit, countsDown: true).font(.ox(28)).monospacedDigit().multilineTextAlignment(.trailing).frame(width: 74) }
                DynamicIslandExpandedRegion(.center) { Text(k.attributes.uebung).font(.headline).lineLimit(1) }
                DynamicIslandExpandedRegion(.bottom) { ProgressView(timerInterval: zeit, countsDown: true, label: { EmptyView() }, currentValueLabel: { EmptyView() }).tint(f.a) }
            } compactLeading: { Image(systemName: "timer").foregroundStyle(f.a)
            } compactTrailing: { Text(timerInterval: zeit, countsDown: true).monospacedDigit().foregroundStyle(f.a).frame(width: 42)
            } minimal: { Image(systemName: "timer").foregroundStyle(f.a) }
        }
    }
}

@main struct HausiWidgets: WidgetBundle {
    var body: some Widget { TagesWidget(); PauseWidget() }
}
