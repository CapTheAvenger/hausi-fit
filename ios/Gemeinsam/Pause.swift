import ActivityKit
import Foundation

/// Satzpause auf dem Sperrbildschirm und in der Dynamic Island.
struct PauseAttribute: ActivityAttributes {
    struct ContentState: Codable, Hashable { var ende: Date; var start: Date }
    var uebung: String
}
